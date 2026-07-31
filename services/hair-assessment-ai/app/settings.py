from __future__ import annotations

import os
from dataclasses import dataclass
from functools import lru_cache

DEFAULT_OPENAI_MODEL = "gpt-5.6-terra"


@dataclass(frozen=True, slots=True)
class Settings:
    """Server-only configuration loaded from the process environment."""

    ai_service_token: str
    openai_api_key: str
    openai_model: str

    @classmethod
    def from_environment(cls) -> Settings:
        return cls(
            ai_service_token=os.getenv("HAIR_AI_SERVICE_TOKEN", "").strip(),
            openai_api_key=os.getenv("OPENAI_API_KEY", "").strip(),
            openai_model=(
                os.getenv("OPENAI_HAIR_ASSESSMENT_MODEL", "").strip()
                or DEFAULT_OPENAI_MODEL
            ),
        )


@lru_cache
def get_settings() -> Settings:
    return Settings.from_environment()
