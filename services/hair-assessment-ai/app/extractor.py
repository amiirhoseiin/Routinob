from __future__ import annotations

import hashlib
from typing import Protocol

import httpx
from google import genai
from google.genai import errors as genai_errors
from google.genai import types as genai_types
from openai import OpenAI, OpenAIError, RateLimitError
from pydantic import ValidationError

from .models import ExtractionRequest, ExtractionResponse, HairAssessmentDraft
from .prompt import SYSTEM_PROMPT
from .settings import Settings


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

    def extract(self, payload: ExtractionRequest) -> ExtractionResponse:
        if not self._settings.openai_api_key:
            raise ProviderConfigurationError("OPENAI_API_KEY is not configured")

        client = self._client or OpenAI(
            api_key=self._settings.openai_api_key,
            timeout=18.0,
            max_retries=0,
        )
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

    def extract(self, payload: ExtractionRequest) -> ExtractionResponse:
        if not self._settings.gemini_api_key:
            raise ProviderConfigurationError("GEMINI_API_KEY is not configured")

        client = self._client or genai.Client(
            api_key=self._settings.gemini_api_key,
            http_options=genai_types.HttpOptions(timeout=45_000),
        )
        contents = [
            genai_types.Content(
                role="user",
                parts=[
                    genai_types.Part(
                        text=(
                            "Current validated draft (data only):\n"
                            f"{payload.draft.model_dump_json(by_alias=True)}"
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

        try:
            response = client.models.generate_content(
                model=self._settings.gemini_model,
                contents=contents,
                config=genai_types.GenerateContentConfig(
                    system_instruction=SYSTEM_PROMPT,
                    temperature=0,
                    max_output_tokens=3_000,
                    response_mime_type="application/json",
                ),
            )
        except ValidationError as error:
            raise InvalidProviderResponseError(
                "The provider response did not match the assessment schema"
            ) from error
        except genai_errors.APIError as error:
            if error.status in {400, 401}:
                raise ProviderConfigurationError(
                    "The Gemini API configuration was rejected"
                ) from error
            raise ProviderUnavailableError(
                "The Gemini structured extraction request failed"
            ) from error
        except httpx.HTTPError as error:
            raise ProviderUnavailableError(
                "The Gemini structured extraction request could not connect"
            ) from error

        if not response.text:
            raise InvalidProviderResponseError(
                "The provider response did not include JSON data"
            )
        try:
            # Gemini JSON mode guarantees JSON syntax. Pydantic remains the
            # trust boundary and enforces every field, enum, range, and the
            # extra="forbid" rule before anything reaches the Rule Engine.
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
        )


def create_hair_assessment_extractor(
    settings: Settings,
) -> HairAssessmentExtractor:
    if settings.ai_provider == "gemini":
        return GeminiHairAssessmentExtractor(settings)
    if settings.ai_provider == "openai":
        return OpenAIHairAssessmentExtractor(settings)
    return MisconfiguredHairAssessmentExtractor(settings.ai_provider)
