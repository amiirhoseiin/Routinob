from fastapi.testclient import TestClient

from tests.conftest import extraction_request


def test_health_does_not_require_authentication(client: TestClient) -> None:
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {
        "status": "ok",
        "service": "routinob-hair-assessment-ai",
        "configured": True,
    }


def test_extraction_requires_internal_token(client: TestClient) -> None:
    response = client.post(
        "/v1/hair-assessment/extract",
        json=extraction_request(),
    )

    assert response.status_code == 401
    assert response.json()["detail"]["code"] == "INVALID_SERVICE_TOKEN"


def test_extraction_returns_a_versioned_validated_draft(
    client: TestClient,
) -> None:
    response = client.post(
        "/v1/hair-assessment/extract",
        headers={"Authorization": "Bearer internal-test-token"},
        json=extraction_request(),
    )

    assert response.status_code == 200
    body = response.json()
    assert body["schemaVersion"] == "hair-assessment.v2"
    assert body["promptVersion"] == "hair-assessment-agent.v2"
    assert body["draft"]["hairType"]["value"] == "WAVY"
    assert body["model"] == "test-model"
    assert body["responseId"] == "resp_test"


def test_extraction_rejects_unknown_fields(client: TestClient) -> None:
    payload = extraction_request()
    payload["productCatalog"] = [{"name": "must-not-be-sent"}]

    response = client.post(
        "/v1/hair-assessment/extract",
        headers={"Authorization": "Bearer internal-test-token"},
        json=payload,
    )

    assert response.status_code == 422


def test_extraction_rejects_an_outdated_contract_version(
    client: TestClient,
) -> None:
    payload = extraction_request()
    payload["schemaVersion"] = "hair-assessment.v1"

    response = client.post(
        "/v1/hair-assessment/extract",
        headers={"Authorization": "Bearer internal-test-token"},
        json=payload,
    )

    assert response.status_code == 422


def test_extraction_preserves_explicit_none_for_list_fields(
    client: TestClient,
) -> None:
    payload = extraction_request()
    payload["draft"]["specialConsiderations"] = {
        "value": [],
        "confidence": 1,
        "source": "EXPLICIT",
        "evidence": "شرایط ویژه‌ای ندارد",
    }

    response = client.post(
        "/v1/hair-assessment/extract",
        headers={"Authorization": "Bearer internal-test-token"},
        json=payload,
    )

    assert response.status_code == 200
    trait = response.json()["draft"]["specialConsiderations"]
    assert trait == {
        "value": [],
        "confidence": 1.0,
        "source": "EXPLICIT",
        "evidence": "شرایط ویژه‌ای ندارد",
    }


def test_extraction_rejects_ungrounded_safety_signals(
    client: TestClient,
) -> None:
    payload = extraction_request()
    payload["draft"]["medicalSafety"]["signals"] = [
        {
            "code": "OTHER_WARNING_SIGN",
            "confidence": 1,
            "source": "INFERRED",
            "evidence": "",
        }
    ]

    response = client.post(
        "/v1/hair-assessment/extract",
        headers={"Authorization": "Bearer internal-test-token"},
        json=payload,
    )

    assert response.status_code == 422
