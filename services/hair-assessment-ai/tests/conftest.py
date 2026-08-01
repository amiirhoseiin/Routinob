from __future__ import annotations

from typing import Any

import pytest
from fastapi.testclient import TestClient

from app.main import app, get_extractor
from app.models import (
    PROMPT_VERSION,
    SCHEMA_VERSION,
    ExtractionResponse,
    HairAssessmentDraft,
)
from app.settings import Settings, get_settings


def empty_draft() -> dict[str, Any]:
    unknown = {
        "value": None,
        "confidence": 0,
        "source": "UNKNOWN",
        "evidence": "",
    }
    return {
        "hairType": dict(unknown),
        "scalpType": dict(unknown),
        "primaryConcern": dict(unknown),
        "secondaryConcerns": dict(unknown),
        "isColorTreated": dict(unknown),
        "isBleached": dict(unknown),
        "heatStylingFrequency": dict(unknown),
        "scalpSymptoms": dict(unknown),
        "hairLossPattern": dict(unknown),
        "specialConsiderations": dict(unknown),
        "fragrancePreference": dict(unknown),
        "budgetMaximum": dict(unknown),
        "medicalSafety": {
            "signals": [],
            "clearedSignals": [],
            "requiresProfessionalReview": False,
            "reason": "",
        },
    }


def extraction_request() -> dict[str, Any]:
    return {
        "schemaVersion": SCHEMA_VERSION,
        "promptVersion": PROMPT_VERSION,
        "draft": empty_draft(),
        "transcript": [],
        "userMessage": "موهایم موج‌دار است.",
        "safetyIdentifierSeed": "test-session",
    }


class FakeExtractor:
    def extract(self, payload: Any) -> ExtractionResponse:
        draft_data = payload.draft.model_dump(mode="json", by_alias=True)
        draft_data["hairType"] = {
            "value": "WAVY",
            "confidence": 1,
            "source": "EXPLICIT",
            "evidence": "موهای موج‌دار",
        }
        draft = HairAssessmentDraft.model_validate(draft_data)
        return ExtractionResponse(
            schema_version=SCHEMA_VERSION,
            prompt_version=PROMPT_VERSION,
            draft=draft,
            model="test-model",
            response_id="resp_test",
        )


@pytest.fixture
def client() -> TestClient:
    app.dependency_overrides[get_settings] = lambda: Settings(
        ai_service_token="internal-test-token",
        ai_provider="openai",
        openai_api_key="provider-test-key",
        openai_model="test-model",
    )
    app.dependency_overrides[get_extractor] = FakeExtractor

    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()
