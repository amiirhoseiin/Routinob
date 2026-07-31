from __future__ import annotations

import hashlib

from openai import OpenAI, OpenAIError
from pydantic import ValidationError

from .models import ExtractionRequest, ExtractionResponse, HairAssessmentDraft
from .prompt import SYSTEM_PROMPT
from .settings import Settings


class ProviderConfigurationError(RuntimeError):
    pass


class ProviderUnavailableError(RuntimeError):
    pass


class InvalidProviderResponseError(RuntimeError):
    pass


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
                verbosity="low",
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
