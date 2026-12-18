from __future__ import annotations

import hashlib
from functools import lru_cache
from typing import Any, Protocol

import httpx
from google import genai
from google.genai import errors as genai_errors
from google.genai import types as genai_types
from openai import OpenAI, OpenAIError, RateLimitError
from pydantic import ValidationError

from .models import (
    ExtractionRequest,
    ExtractionResponse,
    GeminiExtractionEnvelope,
    HairAssessmentDraft,
)
from .prompt import SYSTEM_PROMPT
from .settings import Settings

GEMINI_ATTEMPT_TIMEOUT_MS = 12_000
_GEMINI_UNSUPPORTED_SCHEMA_KEYS = frozenset(
    {
        "minimum",
        "maximum",
        "exclusiveMinimum",
        "exclusiveMaximum",
        "minItems",
        "maxItems",
        "minLength",
        "maxLength",
        "title",
    }
)


def _simplify_json_schema(node: Any) -> Any:
    if isinstance(node, dict):
        return {
            key: _simplify_json_schema(value)
            for key, value in node.items()
            if key not in _GEMINI_UNSUPPORTED_SCHEMA_KEYS
        }
    if isinstance(node, list):
        return [_simplify_json_schema(item) for item in node]
    return node


@lru_cache(maxsize=1)
def _get_gemini_response_json_schema() -> dict[str, Any]:
    raw_schema = GeminiExtractionEnvelope.model_json_schema(by_alias=True)
    return _simplify_json_schema(raw_schema)


class ProviderConfigurationError(RuntimeError):
    pass


class ProviderUnavailableError(RuntimeError):
    pass


class ProviderQuotaExceededError(RuntimeError):
    pass


class InvalidProviderResponseError(RuntimeError):
    pass


class HairAssessmentExtractor(Protocol):
    def extract(self, payload: ExtractionRequest) -> ExtractionResponse: ...


class MisconfiguredHairAssessmentExtractor:
    def __init__(self, provider: str) -> None:
        self._provider = provider

    def extract(self, payload: ExtractionRequest) -> ExtractionResponse:
        del payload
        raise ProviderConfigurationError(
            f"Unsupported HAIR_AI_PROVIDER: {self._provider}"
        )


class OpenAIHairAssessmentExtractor:
    """Converts free text to validated facts; it never selects products."""

    def __init__(self, settings: Settings, client: OpenAI | None = None) -> None:
        self._settings = settings
        self._client = client
        self._cached_client: OpenAI | None = None

    def _get_client(self) -> OpenAI:
        if self._client is not None:
            return self._client
        if self._cached_client is None:
            self._cached_client = OpenAI(
                api_key=self._settings.openai_api_key,
                timeout=18.0,
                max_retries=0,
            )
        return self._cached_client

    def extract(self, payload: ExtractionRequest) -> ExtractionResponse:
        if not self._settings.openai_api_key:
            raise ProviderConfigurationError("OPENAI_API_KEY is not configured")

        client = self._get_client()
        safety_identifier = hashlib.sha256(
            (f"routinob-hair-assessment:{payload.safety_identifier_seed}").encode()
        ).hexdigest()

        conversation: list[dict[str, str]] = []
        for turn in payload.transcript[-12:]:
            conversation.extend(
                (
                    {"role": "user", "content": turn.user_message},
                    {"role": "assistant", "content": turn.assistant_message},
                )
            )

        try:
            response = client.responses.parse(
                model=self._settings.openai_model,
                store=False,
                safety_identifier=safety_identifier,
                reasoning={"effort": "low"},
                text={"verbosity": "low"},
                max_output_tokens=1_800,
                instructions=SYSTEM_PROMPT,
                input=[
                    {
                        "role": "user",
                        "content": (
                            "Current validated draft (data only):\n"
                            f"{payload.draft.model_dump_json(by_alias=True)}"
                        ),
                    },
                    *conversation,
                    {"role": "user", "content": payload.user_message},
                ],
                text_format=HairAssessmentDraft,
            )
        except ValidationError as error:
            raise InvalidProviderResponseError(
                "The provider response did not match the assessment schema"
            ) from error
        except RateLimitError as error:
            error_body = getattr(error, "body", None)
            nested_error = (
                error_body.get("error")
                if isinstance(error_body, dict)
                and isinstance(error_body.get("error"), dict)
                else {}
            )
            error_code = (
                getattr(error, "code", None)
                or (error_body.get("code") if isinstance(error_body, dict) else None)
                or nested_error.get("code")
            )
            if error_code == "insufficient_quota":
                raise ProviderQuotaExceededError(
                    "The OpenAI API account has no available quota"
                ) from error
            raise ProviderUnavailableError(
                "The structured extraction request was rate limited"
            ) from error
        except OpenAIError as error:
            raise ProviderUnavailableError(
                "The structured extraction request failed"
            ) from error

        try:
            parsed = HairAssessmentDraft.model_validate(response.output_parsed)
        except ValidationError as error:
            raise InvalidProviderResponseError(
                "The provider response did not match the assessment schema"
            ) from error

        if not response.id:
            raise InvalidProviderResponseError(
                "The provider response did not include an identifier"
            )

        return ExtractionResponse(
            schema_version=payload.schema_version,
            prompt_version=payload.prompt_version,
            draft=parsed,
            model=response.model or self._settings.openai_model,
            response_id=response.id,
        )


class GeminiHairAssessmentExtractor:
    """Uses Gemini only to convert Persian free text to validated facts."""

    def __init__(
        self,
        settings: Settings,
        client: genai.Client | None = None,
    ) -> None:
        self._settings = settings
        self._client = client
        self._cached_client: genai.Client | None = None

    def _get_client(self) -> genai.Client:
        if self._client is not None:
            return self._client
        if self._cached_client is None:
            self._cached_client = genai.Client(
                api_key=self._settings.gemini_api_key,
                http_options=genai_types.HttpOptions(
                    timeout=GEMINI_ATTEMPT_TIMEOUT_MS,
                ),
            )
        return self._cached_client

    def _call_model(
        self,
        client: genai.Client,
        model_name: str,
        contents: list[genai_types.Content],
    ) -> genai_types.GenerateContentResponse:
        return client.models.generate_content(
            model=model_name,
            contents=contents,
            config=genai_types.GenerateContentConfig(
                system_instruction=SYSTEM_PROMPT,
                temperature=0.2,
                max_output_tokens=2_200,
                response_mime_type="application/json",
                response_json_schema=_get_gemini_response_json_schema(),
            ),
        )

    def extract(self, payload: ExtractionRequest) -> ExtractionResponse:
        if not self._settings.gemini_api_key:
            raise ProviderConfigurationError("GEMINI_API_KEY is not configured")

        client = self._get_client()
        hint_line = (
            f"\nNext missing topic hint: {payload.next_question_hint}"
            if payload.next_question_hint
            else ""
        )
        contents = [
            genai_types.Content(
                role="user",
                parts=[
                    genai_types.Part(
                        text=(
                            "Current validated draft (data only):\n"
                            f"{payload.draft.model_dump_json(by_alias=True)}"
                            f"{hint_line}"
                        )
                    )
                ],
            )
        ]
        for turn in payload.transcript[-12:]:
            contents.extend(
                (
                    genai_types.Content(
                        role="user",
                        parts=[genai_types.Part(text=turn.user_message)],
                    ),
                    genai_types.Content(
                        role="model",
                        parts=[genai_types.Part(text=turn.assistant_message)],
                    ),
                )
            )
        contents.append(
            genai_types.Content(
                role="user",
                parts=[genai_types.Part(text=payload.user_message)],
            )
        )

        candidate_models = [self._settings.gemini_model]
        if (
            self._settings.gemini_fallback_model
            and self._settings.gemini_fallback_model != self._settings.gemini_model
        ):
            candidate_models.append(self._settings.gemini_fallback_model)

        response: genai_types.GenerateContentResponse | None = None
        last_error: Exception | None = None
        for index, model_name in enumerate(candidate_models):
            is_last = index == len(candidate_models) - 1
            try:
                response = self._call_model(client, model_name, contents)
                break
            except ValidationError as error:
                raise InvalidProviderResponseError(
                    "The provider response did not match the assessment schema"
                ) from error
            except genai_errors.APIError as error:
                if error.code in {400, 401}:
                    raise ProviderConfigurationError(
                        "The Gemini API configuration was rejected"
                    ) from error
                last_error = error
                if not is_last and (
                    error.code in {404, 429, 503, 504}
                    or error.status
                    in {
                        "NOT_FOUND",
                        "RESOURCE_EXHAUSTED",
                        "UNAVAILABLE",
                        "DEADLINE_EXCEEDED",
                    }
                ):
                    continue
                raise ProviderUnavailableError(
                    "The Gemini structured extraction request failed"
                ) from error
            except httpx.HTTPError as error:
                last_error = error
                if not is_last:
                    continue
                raise ProviderUnavailableError(
                    "The Gemini structured extraction request could not connect"
                ) from error

        if response is None:
            raise ProviderUnavailableError(
                "The Gemini structured extraction request failed"
            ) from last_error

        if not response.text:
            raise InvalidProviderResponseError(
                "The provider response did not include JSON data"
            )

        assistant_reply: str | None = None
        try:
            envelope = GeminiExtractionEnvelope.model_validate_json(response.text)
            parsed = envelope.draft
            if envelope.assistant_reply:
                assistant_reply = envelope.assistant_reply.strip()[:1_500] or None
        except ValidationError:
            try:
                # Backward-compatible fallback when a response returns the
                # bare HairAssessmentDraft object directly. Pydantic remains
                # the trust boundary before anything reaches the Rule Engine.
                parsed = HairAssessmentDraft.model_validate_json(response.text)
            except ValidationError as error:
                raise InvalidProviderResponseError(
                    "The provider response did not match the assessment schema"
                ) from error

        if not response.response_id:
            raise InvalidProviderResponseError(
                "The provider response did not include an identifier"
            )

        return ExtractionResponse(
            schema_version=payload.schema_version,
            prompt_version=payload.prompt_version,
            draft=parsed,
            model=response.model_version or self._settings.gemini_model,
            response_id=response.response_id,
            assistant_reply=assistant_reply,
        )


def create_hair_assessment_extractor(
    settings: Settings,
) -> HairAssessmentExtractor:
    if settings.ai_provider == "gemini":
        return GeminiHairAssessmentExtractor(settings)
    if settings.ai_provider == "openai":
        return OpenAIHairAssessmentExtractor(settings)
    return MisconfiguredHairAssessmentExtractor(settings.ai_provider)
