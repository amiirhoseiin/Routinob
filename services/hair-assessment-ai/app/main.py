from __future__ import annotations

import logging
import secrets
from functools import lru_cache
from typing import Annotated

from fastapi import Depends, FastAPI, Header, HTTPException, status

from .extractor import (
    HairAssessmentExtractor,
    InvalidProviderResponseError,
    ProviderConfigurationError,
    ProviderQuotaExceededError,
    ProviderUnavailableError,
    create_hair_assessment_extractor,
)
from .models import ExtractionRequest, ExtractionResponse, HealthResponse
from .settings import Settings, get_settings

logger = logging.getLogger(__name__)

app = FastAPI(
    title="Routinob Hair Assessment AI",
    version="1.0.0",
    docs_url=None,
    redoc_url=None,
    openapi_url=None,
)


@lru_cache
def get_extractor() -> HairAssessmentExtractor:
    return create_hair_assessment_extractor(get_settings())


def require_internal_token(
    settings: Annotated[Settings, Depends(get_settings)],
    authorization: Annotated[str | None, Header()] = None,
) -> None:
    if not settings.ai_service_token:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail={"code": "SERVICE_NOT_CONFIGURED"},
        )

    scheme, _, supplied_token = (authorization or "").partition(" ")
    authenticated = (
        scheme.lower() == "bearer"
        and bool(supplied_token)
        and secrets.compare_digest(supplied_token, settings.ai_service_token)
    )
    if not authenticated:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail={"code": "INVALID_SERVICE_TOKEN"},
            headers={"WWW-Authenticate": "Bearer"},
        )


@app.get("/health", response_model=HealthResponse)
def health(
    settings: Annotated[Settings, Depends(get_settings)],
) -> HealthResponse:
    return HealthResponse(
        status="ok",
        service="routinob-hair-assessment-ai",
        configured=bool(settings.ai_service_token and settings.provider_configured),
    )


@app.post(
    "/v1/hair-assessment/extract",
    response_model=ExtractionResponse,
    dependencies=[Depends(require_internal_token)],
)
def extract_hair_assessment(
    payload: ExtractionRequest,
    extractor: Annotated[HairAssessmentExtractor, Depends(get_extractor)],
) -> ExtractionResponse:
    try:
        return extractor.extract(payload)
    except ProviderConfigurationError as error:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail={"code": "AI_PROVIDER_NOT_CONFIGURED"},
        ) from error
    except ProviderQuotaExceededError as error:
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail={"code": "AI_PROVIDER_QUOTA_EXCEEDED"},
        ) from error
    except ProviderUnavailableError as error:
        logger.warning("AI provider unavailable: %s", error)
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail={"code": "AI_PROVIDER_UNAVAILABLE"},
        ) from error
    except InvalidProviderResponseError as error:
        logger.warning("Invalid AI provider response: %s", error)
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail={"code": "INVALID_AI_RESPONSE"},
        ) from error
