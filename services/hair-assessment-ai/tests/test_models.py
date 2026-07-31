from typing import Any

import pytest
from openai.lib._pydantic import to_strict_json_schema
from pydantic import ValidationError

from app.models import HairAssessmentDraft, TraitSource
from app.prompt import SYSTEM_PROMPT
from tests.conftest import empty_draft

EXPECTED_DRAFT_FIELDS = {
    "hairType",
    "scalpType",
    "primaryConcern",
    "secondaryConcerns",
    "isColorTreated",
    "isBleached",
    "heatStylingFrequency",
    "scalpSymptoms",
    "hairLossPattern",
    "specialConsiderations",
    "fragrancePreference",
    "budgetMaximum",
    "medicalSafety",
}


def assert_strict_objects(node: Any) -> None:
    if isinstance(node, dict):
        if node.get("type") == "object":
            properties = node.get("properties", {})
            assert node.get("additionalProperties") is False
            assert set(node.get("required", [])) == set(properties)
        for value in node.values():
            assert_strict_objects(value)
    elif isinstance(node, list):
        for value in node:
            assert_strict_objects(value)


def assert_forbidden_schema_keywords_absent(node: Any) -> None:
    forbidden = {
        "allOf",
        "default",
        "dependentRequired",
        "dependentSchemas",
        "if",
        "not",
        "patternProperties",
        "then",
        "uniqueItems",
    }
    if isinstance(node, dict):
        assert forbidden.isdisjoint(node)
        for value in node.values():
            assert_forbidden_schema_keywords_absent(value)
    elif isinstance(node, list):
        for value in node:
            assert_forbidden_schema_keywords_absent(value)


def test_draft_rejects_unsupported_values() -> None:
    draft = empty_draft()
    draft["hairType"] = {
        "value": "COILY",
        "confidence": 1,
        "source": "EXPLICIT",
        "evidence": "آزمایش",
    }

    with pytest.raises(ValidationError):
        HairAssessmentDraft.model_validate(draft)


def test_null_traits_are_normalized_to_unknown() -> None:
    draft = empty_draft()
    draft["scalpType"] = {
        "value": None,
        "confidence": 0.8,
        "source": "INFERRED",
        "evidence": "نباید باقی بماند",
    }

    parsed = HairAssessmentDraft.model_validate(draft)

    assert parsed.scalp_type.value is None
    assert parsed.scalp_type.confidence == 0
    assert parsed.scalp_type.source.value == "UNKNOWN"
    assert parsed.scalp_type.evidence == ""


def test_draft_rejects_extra_fields() -> None:
    draft = empty_draft()
    draft["hairType"]["unexpected"] = True

    with pytest.raises(ValidationError):
        HairAssessmentDraft.model_validate(draft)


def test_system_prompt_forbids_product_recommendations() -> None:
    normalized = SYSTEM_PROMPT.lower()

    assert "never select, rank, mention, or recommend products" in normalized


def test_generated_schema_is_compatible_with_strict_structured_outputs() -> None:
    schema = to_strict_json_schema(HairAssessmentDraft)

    assert schema["type"] == "object"
    assert "anyOf" not in schema
    assert set(schema["properties"]) == EXPECTED_DRAFT_FIELDS
    assert_strict_objects(schema)
    assert_forbidden_schema_keywords_absent(schema)


@pytest.mark.parametrize(
    ("json_field", "model_field"),
    [
        ("secondaryConcerns", "secondary_concerns"),
        ("scalpSymptoms", "scalp_symptoms"),
        ("specialConsiderations", "special_considerations"),
    ],
)
def test_explicit_empty_lists_are_resolved_facts(
    json_field: str,
    model_field: str,
) -> None:
    draft = empty_draft()
    draft[json_field] = {
        "value": [],
        "confidence": 1,
        "source": "EXPLICIT",
        "evidence": "هیچ علامتی ندارد",
    }

    parsed = HairAssessmentDraft.model_validate(draft)
    trait = getattr(parsed, model_field)

    assert trait.value == []
    assert trait.confidence == 1
    assert trait.source is TraitSource.EXPLICIT
    assert trait.evidence == "هیچ علامتی ندارد"


@pytest.mark.parametrize(
    ("json_field", "model_field", "value"),
    [
        ("secondaryConcerns", "secondary_concerns", ["DRYNESS"]),
        ("isColorTreated", "is_color_treated", True),
        ("isBleached", "is_bleached", True),
        (
            "heatStylingFrequency",
            "heat_styling_frequency",
            "THREE_PLUS_WEEKLY",
        ),
        ("scalpSymptoms", "scalp_symptoms", ["ITCHING"]),
        ("hairLossPattern", "hair_loss_pattern", "GRADUAL_DIFFUSE"),
        (
            "specialConsiderations",
            "special_considerations",
            ["FREQUENT_SWIMMING"],
        ),
        (
            "fragrancePreference",
            "fragrance_preference",
            "AVOID_STRONG_FRAGRANCE",
        ),
        ("budgetMaximum", "budget_maximum", 500_000),
    ],
)
def test_inferred_explicit_only_facts_are_ignored_safely(
    json_field: str,
    model_field: str,
    value: Any,
) -> None:
    draft = empty_draft()
    draft[json_field] = {
        "value": value,
        "confidence": 0.99,
        "source": "INFERRED",
        "evidence": "برداشت مدل",
    }

    parsed = HairAssessmentDraft.model_validate(draft)
    trait = getattr(parsed, model_field)

    assert trait.value is None
    assert trait.confidence == 0
    assert trait.source is TraitSource.UNKNOWN
    assert trait.evidence == ""


def test_sudden_hair_loss_creates_deterministic_safety_gate() -> None:
    draft = empty_draft()
    draft["hairLossPattern"] = {
        "value": "SUDDEN_DIFFUSE",
        "confidence": 1,
        "source": "EXPLICIT",
        "evidence": "ریزش ناگهانی شروع شده",
    }

    parsed = HairAssessmentDraft.model_validate(draft)

    assert parsed.medical_safety.requires_professional_review is True
    assert {signal.code.value for signal in parsed.medical_safety.signals} == {
        "SUDDEN_OR_SEVERE_HAIR_LOSS"
    }


def test_secondary_concerns_remove_primary_and_duplicates() -> None:
    draft = empty_draft()
    draft["primaryConcern"] = {
        "value": "FRIZZ",
        "confidence": 1,
        "source": "EXPLICIT",
        "evidence": "وز اولویت اصلی است",
    }
    draft["secondaryConcerns"] = {
        "value": ["FRIZZ", "DRYNESS", "DRYNESS"],
        "confidence": 1,
        "source": "EXPLICIT",
        "evidence": "خشکی هم دارد",
    }

    parsed = HairAssessmentDraft.model_validate(draft)

    assert [item.value for item in parsed.secondary_concerns.value or []] == ["DRYNESS"]


@pytest.mark.parametrize(
    ("json_field", "value", "expected_signal"),
    [
        (
            "hairLossPattern",
            "SUDDEN_DIFFUSE",
            "SUDDEN_OR_SEVERE_HAIR_LOSS",
        ),
        ("hairLossPattern", "PATCHY", "PATCHY_HAIR_LOSS"),
        (
            "scalpSymptoms",
            ["OPEN_SORE_OR_BLEEDING"],
            "OPEN_SORE_OR_BLEEDING",
        ),
        ("scalpSymptoms", ["PUS_OR_INFECTION"], "PUS_OR_INFECTION"),
        (
            "scalpSymptoms",
            ["TENDERNESS_OR_PAIN"],
            "INTENSE_PAIN_OR_BURNING",
        ),
        (
            "specialConsiderations",
            ["DIAGNOSED_SCALP_CONDITION"],
            "DIAGNOSED_SCALP_CONDITION",
        ),
        (
            "specialConsiderations",
            ["RECENT_SCALP_PROCEDURE"],
            "RECENT_SCALP_PROCEDURE",
        ),
    ],
)
def test_controlled_facts_create_deterministic_safety_signals(
    json_field: str,
    value: Any,
    expected_signal: str,
) -> None:
    draft = empty_draft()
    draft[json_field] = {
        "value": value,
        "confidence": 1,
        "source": "EXPLICIT",
        "evidence": "نشانه را صریح گزارش کرده است",
    }

    parsed = HairAssessmentDraft.model_validate(draft)

    assert parsed.medical_safety.requires_professional_review is True
    assert expected_signal in {
        signal.code.value for signal in parsed.medical_safety.signals
    }


def test_breakage_is_not_treated_as_a_medical_hair_loss_signal() -> None:
    draft = empty_draft()
    draft["hairLossPattern"] = {
        "value": "BREAKAGE",
        "confidence": 1,
        "source": "EXPLICIT",
        "evidence": "مو از وسط ساقه خرد می‌شود",
    }

    parsed = HairAssessmentDraft.model_validate(draft)

    assert parsed.medical_safety.signals == []
    assert parsed.medical_safety.requires_professional_review is False
    assert parsed.medical_safety.reason == ""


def test_cleared_signal_is_removed_when_supporting_fact_is_also_gone() -> None:
    draft = empty_draft()
    draft["medicalSafety"] = {
        "signals": [
            {
                "code": "SERIOUS_PRODUCT_REACTION",
                "confidence": 1,
                "source": "EXPLICIT",
                "evidence": "  واکنش شدید قبلی  ",
            }
        ],
        "clearedSignals": [
            "SERIOUS_PRODUCT_REACTION",
            "SERIOUS_PRODUCT_REACTION",
        ],
        "requiresProfessionalReview": True,
        "reason": "این مقدار ورودی نباید قابل اعتماد باشد",
    }

    parsed = HairAssessmentDraft.model_validate(draft)

    assert parsed.medical_safety.signals == []
    assert parsed.medical_safety.cleared_signals == ["SERIOUS_PRODUCT_REACTION"]
    assert parsed.medical_safety.requires_professional_review is False
    assert parsed.medical_safety.reason == ""


def test_signal_cannot_be_cleared_while_supporting_fact_remains() -> None:
    draft = empty_draft()
    draft["hairLossPattern"] = {
        "value": "PATCHY",
        "confidence": 1,
        "source": "EXPLICIT",
        "evidence": "ریزش هنوز تکه‌ای است",
    }
    draft["medicalSafety"]["clearedSignals"] = ["PATCHY_HAIR_LOSS"]

    parsed = HairAssessmentDraft.model_validate(draft)

    assert [signal.code.value for signal in parsed.medical_safety.signals] == [
        "PATCHY_HAIR_LOSS"
    ]
    assert parsed.medical_safety.requires_professional_review is True


def test_provider_safety_signal_evidence_is_trimmed_and_deduplicated() -> None:
    draft = empty_draft()
    draft["medicalSafety"]["signals"] = [
        {
            "code": "RAPIDLY_WORSENING",
            "confidence": 0.8,
            "source": "EXPLICIT",
            "evidence": "نسخه قدیمی",
        },
        {
            "code": "RAPIDLY_WORSENING",
            "confidence": 1,
            "source": "EXPLICIT",
            "evidence": "  وضعیت سریع بدتر شده  ",
        },
    ]

    parsed = HairAssessmentDraft.model_validate(draft)

    assert len(parsed.medical_safety.signals) == 1
    assert parsed.medical_safety.signals[0].evidence == "وضعیت سریع بدتر شده"
    assert parsed.medical_safety.reason == "بدترشدن سریع وضعیت پوست سر"


def test_safety_signal_without_grounded_evidence_is_rejected() -> None:
    draft = empty_draft()
    draft["medicalSafety"]["signals"] = [
        {
            "code": "OTHER_WARNING_SIGN",
            "confidence": 1,
            "source": "INFERRED",
            "evidence": "   ",
        }
    ]

    with pytest.raises(ValidationError, match="requires grounded evidence"):
        HairAssessmentDraft.model_validate(draft)


def test_oily_scalp_and_dry_lengths_remain_separate_adaptive_facts() -> None:
    draft = empty_draft()
    draft["scalpType"] = {
        "value": "OILY",
        "confidence": 0.95,
        "source": "INFERRED",
        "evidence": "ریشه روز بعد از حمام چرب می‌شود",
    }
    draft["primaryConcern"] = {
        "value": "DRYNESS",
        "confidence": 0.95,
        "source": "INFERRED",
        "evidence": "ساقه خشک گزارش شده است",
    }

    parsed = HairAssessmentDraft.model_validate(draft)

    assert parsed.scalp_type.value.value == "OILY"
    assert parsed.primary_concern.value.value == "DRYNESS"


def test_bleach_and_color_fields_are_kept_logically_consistent() -> None:
    draft = empty_draft()
    draft["isBleached"] = {
        "value": True,
        "confidence": 1,
        "source": "EXPLICIT",
        "evidence": "مو دکلره شده است",
    }

    parsed = HairAssessmentDraft.model_validate(draft)

    assert parsed.is_bleached.value is True
    assert parsed.is_color_treated.value is True
    assert parsed.is_color_treated.source is TraitSource.EXPLICIT


def test_explicit_no_color_clears_stale_bleach_state() -> None:
    draft = empty_draft()
    draft["isColorTreated"] = {
        "value": False,
        "confidence": 1,
        "source": "EXPLICIT",
        "evidence": "قسمت‌های قبلی کوتاه شده و مو اکنون طبیعی است",
    }
    draft["isBleached"] = {
        "value": True,
        "confidence": 1,
        "source": "EXPLICIT",
        "evidence": "اطلاعات قدیمی دکلره",
    }

    parsed = HairAssessmentDraft.model_validate(draft)

    assert parsed.is_color_treated.value is False
    assert parsed.is_bleached.value is None
    assert parsed.is_bleached.source is TraitSource.UNKNOWN
    assert parsed.is_bleached.evidence == ""


def test_prompt_covers_explicit_none_and_adaptive_safety_boundaries() -> None:
    normalized_prompt = " ".join(SYSTEM_PROMPT.split())

    assert 'An explicit answer of "none" for a list' in normalized_prompt
    assert "Distinguish oily roots with dry lengths" in normalized_prompt
    assert "BREAKAGE is not evidence of medical hair loss" in normalized_prompt
    assert "Silence is not a correction" in normalized_prompt
