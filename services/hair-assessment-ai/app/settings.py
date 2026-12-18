from __future__ import annotations

import os
from dataclasses import dataclass
from functools import lru_cache

DEFAULT_OPENAI_MODEL = "gpt-5.6-terra"
DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite"
DEFAULT_GEMINI_FALLBACK_MODEL = "gemini-3.1-flash-lite"
DEFAULT_AI_PROVIDER = "gemini"


@dataclass(frozen=True, slots=True)
class Settings:
    """Server-only configuration loaded from the process environment."""

    ai_service_token: str
    openai_api_key: str = ""
    openai_model: str = DEFAULT_OPENAI_MODEL
    ai_provider: str = DEFAULT_AI_PROVIDER
    gemini_api_key: str = ""
    gemini_model: str = DEFAULT_GEMINI_MODEL
    gemini_fallback_model: str = DEFAULT_GEMINI_FALLBACK_MODEL

    @property
    def provider_configured(self) -> bool:
        if self.ai_provider == "gemini":
            return bool(self.gemini_api_key)
        if self.ai_provider == "openai":
            return bool(self.openai_api_key)
        return False

    @classmethod
    def from_environment(cls) -> Settings:
        return cls(
            ai_service_token=os.getenv("HAIR_AI_SERVICE_TOKEN", "").strip(),
            ai_provider=(
                os.getenv("HAIR_AI_PROVIDER", "").strip().lower()
                or DEFAULT_AI_PROVIDER
            ),
            gemini_api_key=os.getenv("GEMINI_API_KEY", "").strip(),
            gemini_model=(
                os.getenv("GEMINI_HAIR_ASSESSMENT_MODEL", "").strip()
                or DEFAULT_GEMINI_MODEL
            ),
            gemini_fallback_model=(
                os.getenv("GEMINI_HAIR_ASSESSMENT_FALLBACK_MODEL", "").strip()
                or DEFAULT_GEMINI_FALLBACK_MODEL
            ),
            openai_api_key=os.getenv("OPENAI_API_KEY", "").strip(),
            openai_model=(
                os.getenv("OPENAI_HAIR_ASSESSMENT_MODEL", "").strip()
                or DEFAULT_OPENAI_MODEL
            ),
        )


@lru_cache
def get_settings() -> Settings:
    return Settings.from_environment()
