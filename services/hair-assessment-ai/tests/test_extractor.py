import json
from types import SimpleNamespace
from typing import Any

import httpx
import pytest
from google.genai import errors as genai_errors
from openai import RateLimitError

from app.extractor import (
    GeminiHairAssessmentExtractor,
    InvalidProviderResponseError,
    OpenAIHairAssessmentExtractor,
    ProviderConfigurationError,
    ProviderQuotaExceededError,
    create_hair_assessment_extractor,
)
from app.models import ExtractionRequest, HairAssessmentDraft
from app.prompt import SYSTEM_PROMPT
from app.settings import Settings
from tests.conftest import extraction_request


class FakeResponses:
    def __init__(self, output: HairAssessmentDraft) -> None:
        self.output = output
        self.arguments: dict[str, Any] = {}

    def parse(self, **arguments: Any) -> Any:
        self.arguments = arguments
        return SimpleNamespace(
            output_parsed=self.output,
            model="resolved-test-model",
            id="resp_mocked",
        )


class FakeOpenAIClient:
    def __init__(self, output: HairAssessmentDraft) -> None:
        self.responses = FakeResponses(output)


def test_extractor_uses_structured_outputs_without_storing_provider_data() -> None:
    payload = ExtractionRequest.model_validate(extraction_request())
    fake_client = FakeOpenAIClient(payload.draft)
    extractor = OpenAIHairAssessmentExtractor(
        Settings(
            ai_service_token="internal-token",
            openai_api_key="provider-key",
            openai_model="configured-test-model",
        ),
        client=fake_client,  # type: ignore[arg-type]
    )

    result = extractor.extract(payload)

    assert result.response_id == "resp_mocked"
    assert result.model == "resolved-test-model"
    assert fake_client.responses.arguments["store"] is False
    assert fake_client.responses.arguments["text_format"] is HairAssessmentDraft
    assert fake_client.responses.arguments["instructions"] == SYSTEM_PROMPT
    assert fake_client.responses.arguments["reasoning"] == {"effort": "low"}
    assert fake_client.responses.arguments["text"] == {"verbosity": "low"}
    assert len(fake_client.responses.arguments["safety_identifier"]) == 64


def test_extractor_refuses_to_run_without_provider_key() -> None:
    payload = ExtractionRequest.model_validate(extraction_request())
    extractor = OpenAIHairAssessmentExtractor(
        Settings(
            ai_service_token="internal-token",
            openai_api_key="",
            openai_model="configured-test-model",
        )
    )

    with pytest.raises(ProviderConfigurationError):
        extractor.extract(payload)


def test_extractor_rejects_an_empty_parsed_provider_response() -> None:
    payload = ExtractionRequest.model_validate(extraction_request())
    fake_client = FakeOpenAIClient(payload.draft)
    fake_client.responses.output = None  # type: ignore[assignment]
    extractor = OpenAIHairAssessmentExtractor(
        Settings(
            ai_service_token="internal-token",
            openai_api_key="provider-key",
            openai_model="configured-test-model",
        ),
        client=fake_client,  # type: ignore[arg-type]
    )

    with pytest.raises(InvalidProviderResponseError):
        extractor.extract(payload)


class InvalidStructuredResponses:
    def parse(self, **arguments: Any) -> Any:
        del arguments
        HairAssessmentDraft.model_validate({})
        raise AssertionError("model validation should have raised")


class InvalidStructuredOpenAIClient:
    responses = InvalidStructuredResponses()


class QuotaExceededResponses:
    def parse(self, **arguments: Any) -> Any:
        del arguments
        raise RateLimitError(
            "No API quota is available",
            response=httpx.Response(
                429,
                request=httpx.Request("POST", "https://api.openai.com/v1/responses"),
            ),
            body={"error": {"code": "insufficient_quota"}},
        )


class QuotaExceededOpenAIClient:
    responses = QuotaExceededResponses()


def test_extractor_classifies_sdk_validation_as_an_invalid_response() -> None:
    payload = ExtractionRequest.model_validate(extraction_request())
    extractor = OpenAIHairAssessmentExtractor(
        Settings(
            ai_service_token="internal-token",
            openai_api_key="provider-key",
            openai_model="configured-test-model",
        ),
        client=InvalidStructuredOpenAIClient(),  # type: ignore[arg-type]
    )

    with pytest.raises(InvalidProviderResponseError):
        extractor.extract(payload)


def test_extractor_classifies_exhausted_api_quota() -> None:
    payload = ExtractionRequest.model_validate(extraction_request())
    extractor = OpenAIHairAssessmentExtractor(
        Settings(
            ai_service_token="internal-token",
            openai_api_key="provider-key",
            openai_model="configured-test-model",
        ),
        client=QuotaExceededOpenAIClient(),  # type: ignore[arg-type]
    )

    with pytest.raises(ProviderQuotaExceededError):
        extractor.extract(payload)


def test_extractor_keeps_transcript_order_and_current_message_last() -> None:
    request = extraction_request()
    request["transcript"] = [
        {
            "userMessage": "ابتدا فکر می‌کردم موهایم صاف است.",
            "assistantMessage": "آیا مطمئن هستی؟",
        },
        {
            "userMessage": "بعد از خشک شدن موج S دارد.",
            "assistantMessage": "پس احتمالاً موج‌دار است.",
        },
    ]
    request["userMessage"] = "اصلاح می‌کنم: موهایم موج‌دار است."
    payload = ExtractionRequest.model_validate(request)
    fake_client = FakeOpenAIClient(payload.draft)
    extractor = OpenAIHairAssessmentExtractor(
        Settings(
            ai_service_token="internal-token",
            openai_api_key="provider-key",
            openai_model="configured-test-model",
        ),
        client=fake_client,  # type: ignore[arg-type]
    )

    extractor.extract(payload)

    messages = fake_client.responses.arguments["input"]
    assert messages[0]["content"].startswith("Current validated draft")
    assert [message["role"] for message in messages[1:]] == [
        "user",
        "assistant",
        "user",
        "assistant",
        "user",
    ]
    assert messages[-1]["content"] == request["userMessage"]


class FakeGeminiModels:
    def __init__(self, output: HairAssessmentDraft) -> None:
        self.text = output.model_dump_json(by_alias=True)
        self.arguments: dict[str, Any] = {}

    def generate_content(self, **arguments: Any) -> Any:
        self.arguments = arguments
        return SimpleNamespace(
            text=self.text,
            model_version="resolved-gemini-model",
            response_id="gemini_mocked",
        )


class FakeGeminiClient:
    def __init__(self, output: HairAssessmentDraft) -> None:
        self.models = FakeGeminiModels(output)


def test_gemini_extractor_uses_validated_structured_output() -> None:
    request = extraction_request()
    request["transcript"] = [
        {
            "userMessage": "ریشه موهایم زود چرب می‌شود.",
            "assistantMessage": "ساقه موها چطور است؟",
        }
    ]
    request["userMessage"] = "ساقه موهایم خشک است."
    payload = ExtractionRequest.model_validate(request)
    fake_client = FakeGeminiClient(payload.draft)
    extractor = GeminiHairAssessmentExtractor(
        Settings(
            ai_service_token="internal-token",
            ai_provider="gemini",
            gemini_api_key="provider-key",
            gemini_model="configured-gemini-model",
        ),
        client=fake_client,  # type: ignore[arg-type]
    )

    result = extractor.extract(payload)

    assert result.response_id == "gemini_mocked"
    assert result.model == "resolved-gemini-model"
    arguments = fake_client.models.arguments
    assert arguments["model"] == "configured-gemini-model"
    assert arguments["config"].system_instruction == SYSTEM_PROMPT
    assert arguments["config"].response_mime_type == "application/json"
    assert arguments["config"].response_schema is None
    assert isinstance(arguments["config"].response_json_schema, dict)
    assert set(arguments["config"].response_json_schema["properties"]) == {
        "draft",
        "assistantReply",
    }
    assert [content.role for content in arguments["contents"]] == [
        "user",
        "user",
        "model",
        "user",
    ]


def test_gemini_extractor_refuses_to_run_without_provider_key() -> None:
    payload = ExtractionRequest.model_validate(extraction_request())
    extractor = GeminiHairAssessmentExtractor(
        Settings(
            ai_service_token="internal-token",
            ai_provider="gemini",
            gemini_api_key="",
        )
    )

    with pytest.raises(ProviderConfigurationError):
        extractor.extract(payload)


def test_gemini_extractor_rejects_json_that_does_not_match_the_app_schema() -> None:
    payload = ExtractionRequest.model_validate(extraction_request())
    fake_client = FakeGeminiClient(payload.draft)
    fake_client.models.text = '{"hairType": {}}'
    extractor = GeminiHairAssessmentExtractor(
        Settings(
            ai_service_token="internal-token",
            ai_provider="gemini",
            gemini_api_key="provider-key",
        ),
        client=fake_client,  # type: ignore[arg-type]
    )

    with pytest.raises(InvalidProviderResponseError):
        extractor.extract(payload)


def test_extractor_factory_selects_the_configured_provider() -> None:
    gemini = create_hair_assessment_extractor(
        Settings(ai_service_token="token", ai_provider="gemini")
    )
    openai = create_hair_assessment_extractor(
        Settings(ai_service_token="token", ai_provider="openai")
    )

    assert isinstance(gemini, GeminiHairAssessmentExtractor)
    assert isinstance(openai, OpenAIHairAssessmentExtractor)


def test_gemini_extractor_parses_conversational_envelope_and_hint() -> None:
    request = extraction_request()
    request["nextQuestionHint"] = "وضعیت رنگ مو"
    payload = ExtractionRequest.model_validate(request)
    fake_client = FakeGeminiClient(payload.draft)
    expected_reply = (
        "سلام! خیلی ممنون که گفتی، راستی موهات رو رنگ یا دکلره هم کردی؟"
    )
    fake_client.models.text = json.dumps(
        {
            "draft": payload.draft.model_dump(mode="json", by_alias=True),
            "assistantReply": expected_reply,
        }
    )
    extractor = GeminiHairAssessmentExtractor(
        Settings(
            ai_service_token="internal-token",
            ai_provider="gemini",
            gemini_api_key="provider-key",
            gemini_model="gemini-3.5-flash-lite",
        ),
        client=fake_client,  # type: ignore[arg-type]
    )

    result = extractor.extract(payload)

    assert result.assistant_reply == expected_reply
    assert "Next missing topic hint: وضعیت رنگ مو" in (
        fake_client.models.arguments["contents"][0].parts[0].text
    )


class FallbackGeminiModels:
    def __init__(self, output: HairAssessmentDraft) -> None:
        self.calls: list[str] = []
        self.text = output.model_dump_json(by_alias=True)

    def generate_content(self, **arguments: Any) -> Any:
        self.calls.append(arguments["model"])
        if len(self.calls) == 1:
            raise genai_errors.APIError(
                504,
                {
                    "error": {
                        "code": 504,
                        "message": "Deadline expired",
                        "status": "DEADLINE_EXCEEDED",
                    }
                },
            )
        return SimpleNamespace(
            text=self.text,
            model_version="gemini-3.1-flash-lite",
            response_id="gemini_fallback",
        )


class FallbackGeminiClient:
    def __init__(self, output: HairAssessmentDraft) -> None:
        self.models = FallbackGeminiModels(output)


def test_gemini_extractor_falls_back_on_deadline_exceeded() -> None:
    payload = ExtractionRequest.model_validate(extraction_request())
    fake_client = FallbackGeminiClient(payload.draft)
    extractor = GeminiHairAssessmentExtractor(
        Settings(
            ai_service_token="internal-token",
            ai_provider="gemini",
            gemini_api_key="provider-key",
            gemini_model="gemini-3.5-flash",
            gemini_fallback_model="gemini-3.1-flash-lite",
        ),
        client=fake_client,  # type: ignore[arg-type]
    )

    result = extractor.extract(payload)

    assert fake_client.models.calls == [
        "gemini-3.5-flash",
        "gemini-3.1-flash-lite",
    ]
    assert result.model == "gemini-3.1-flash-lite"
    assert result.response_id == "gemini_fallback"
