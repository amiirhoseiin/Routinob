from types import SimpleNamespace
from typing import Any

import pytest

from app.extractor import (
    InvalidProviderResponseError,
    OpenAIHairAssessmentExtractor,
    ProviderConfigurationError,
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
    assert fake_client.responses.arguments["verbosity"] == "low"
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
