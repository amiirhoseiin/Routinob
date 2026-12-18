from __future__ import annotations

from enum import StrEnum
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator

SCHEMA_VERSION = "hair-assessment.v2"
PROMPT_VERSION = "hair-assessment-agent.v2"


def to_camel(value: str) -> str:
    first, *rest = value.split("_")
    return first + "".join(part.capitalize() for part in rest)


class StrictModel(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
        extra="forbid",
    )


class TraitSource(StrEnum):
    EXPLICIT = "EXPLICIT"
    INFERRED = "INFERRED"
    UNKNOWN = "UNKNOWN"


class KnownTraitSource(StrEnum):
    EXPLICIT = "EXPLICIT"
    INFERRED = "INFERRED"


class HairType(StrEnum):
    STRAIGHT = "STRAIGHT"
    WAVY = "WAVY"
    CURLY = "CURLY"


class ScalpType(StrEnum):
    DRY = "DRY"
    NORMAL = "NORMAL"
    OILY = "OILY"


class PrimaryConcern(StrEnum):
    FRIZZ = "FRIZZ"
    DRYNESS = "DRYNESS"
    DANDRUFF = "DANDRUFF"
    HAIR_LOSS = "HAIR_LOSS"
    DAMAGE = "DAMAGE"


class FragrancePreference(StrEnum):
    NO_PREFERENCE = "NO_PREFERENCE"
    AVOID_STRONG_FRAGRANCE = "AVOID_STRONG_FRAGRANCE"


class HeatStylingFrequency(StrEnum):
    RARELY_OR_NEVER = "RARELY_OR_NEVER"
    ONE_TO_TWO_WEEKLY = "ONE_TO_TWO_WEEKLY"
    THREE_PLUS_WEEKLY = "THREE_PLUS_WEEKLY"


class ScalpSymptom(StrEnum):
    ITCHING = "ITCHING"
    FLAKING = "FLAKING"
    REDNESS_OR_BURNING = "REDNESS_OR_BURNING"
    TENDERNESS_OR_PAIN = "TENDERNESS_OR_PAIN"
    OPEN_SORE_OR_BLEEDING = "OPEN_SORE_OR_BLEEDING"
    PUS_OR_INFECTION = "PUS_OR_INFECTION"


class HairLossPattern(StrEnum):
    GRADUAL_DIFFUSE = "GRADUAL_DIFFUSE"
    SUDDEN_DIFFUSE = "SUDDEN_DIFFUSE"
    PATCHY = "PATCHY"
    BREAKAGE = "BREAKAGE"
    POSTPARTUM = "POSTPARTUM"
    UNSURE = "UNSURE"


class SpecialConsideration(StrEnum):
    KNOWN_INGREDIENT_REACTION = "KNOWN_INGREDIENT_REACTION"
    DIAGNOSED_SCALP_CONDITION = "DIAGNOSED_SCALP_CONDITION"
    PREGNANT_OR_BREASTFEEDING = "PREGNANT_OR_BREASTFEEDING"
    UNDER_12 = "UNDER_12"
    RECENT_SCALP_PROCEDURE = "RECENT_SCALP_PROCEDURE"
    CHEMICAL_STRAIGHTENING_OR_PERM = "CHEMICAL_STRAIGHTENING_OR_PERM"
    EXTENSIONS_OR_PROTECTIVE_STYLE = "EXTENSIONS_OR_PROTECTIVE_STYLE"
    FREQUENT_SWIMMING = "FREQUENT_SWIMMING"


class HairSafetySignalCode(StrEnum):
    SUDDEN_OR_SEVERE_HAIR_LOSS = "SUDDEN_OR_SEVERE_HAIR_LOSS"
    PATCHY_HAIR_LOSS = "PATCHY_HAIR_LOSS"
    OPEN_SORE_OR_BLEEDING = "OPEN_SORE_OR_BLEEDING"
    PUS_OR_INFECTION = "PUS_OR_INFECTION"
    INTENSE_PAIN_OR_BURNING = "INTENSE_PAIN_OR_BURNING"
    RAPIDLY_WORSENING = "RAPIDLY_WORSENING"
    SERIOUS_PRODUCT_REACTION = "SERIOUS_PRODUCT_REACTION"
    DIAGNOSED_SCALP_CONDITION = "DIAGNOSED_SCALP_CONDITION"
    RECENT_SCALP_PROCEDURE = "RECENT_SCALP_PROCEDURE"
    OTHER_WARNING_SIGN = "OTHER_WARNING_SIGN"


Confidence = Annotated[float, Field(ge=0, le=1)]
BudgetMaximum = Annotated[int, Field(gt=0, le=1_000_000_000)]


class HairTypeTrait(StrictModel):
    value: HairType | None
    confidence: Confidence
    source: TraitSource
    evidence: str


class ScalpTypeTrait(StrictModel):
    value: ScalpType | None
    confidence: Confidence
    source: TraitSource
    evidence: str


class PrimaryConcernTrait(StrictModel):
    value: PrimaryConcern | None
    confidence: Confidence
    source: TraitSource
    evidence: str


class SecondaryConcernsTrait(StrictModel):
    value: Annotated[list[PrimaryConcern], Field(max_length=5)] | None
    confidence: Confidence
    source: TraitSource
    evidence: str


class BooleanTrait(StrictModel):
    value: bool | None
    confidence: Confidence
    source: TraitSource
    evidence: str


class HeatStylingFrequencyTrait(StrictModel):
    value: HeatStylingFrequency | None
    confidence: Confidence
    source: TraitSource
    evidence: str


class ScalpSymptomsTrait(StrictModel):
    value: Annotated[list[ScalpSymptom], Field(max_length=6)] | None
    confidence: Confidence
    source: TraitSource
    evidence: str


class HairLossPatternTrait(StrictModel):
    value: HairLossPattern | None
    confidence: Confidence
    source: TraitSource
    evidence: str


class SpecialConsiderationsTrait(StrictModel):
    value: Annotated[list[SpecialConsideration], Field(max_length=8)] | None
    confidence: Confidence
    source: TraitSource
    evidence: str


class FragrancePreferenceTrait(StrictModel):
    value: FragrancePreference | None
    confidence: Confidence
    source: TraitSource
    evidence: str


class BudgetMaximumTrait(StrictModel):
    value: BudgetMaximum | None
    confidence: Confidence
    source: TraitSource
    evidence: str


class SafetySignal(StrictModel):
    code: HairSafetySignalCode
    confidence: Confidence
    source: KnownTraitSource
    evidence: str


class MedicalSafety(StrictModel):
    signals: Annotated[list[SafetySignal], Field(max_length=10)]
    cleared_signals: Annotated[list[HairSafetySignalCode], Field(max_length=10)]
    requires_professional_review: bool
    reason: str


SAFETY_REASON_LABELS: dict[HairSafetySignalCode, str] = {
    HairSafetySignalCode.SUDDEN_OR_SEVERE_HAIR_LOSS: "ریزش ناگهانی یا شدید",
    HairSafetySignalCode.PATCHY_HAIR_LOSS: "ریزش تکه‌ای",
    HairSafetySignalCode.OPEN_SORE_OR_BLEEDING: "زخم باز یا خون‌ریزی پوست سر",
    HairSafetySignalCode.PUS_OR_INFECTION: "نشانه‌های احتمالی عفونت یا ترشح",
    HairSafetySignalCode.INTENSE_PAIN_OR_BURNING: "درد یا سوزش شدید",
    HairSafetySignalCode.RAPIDLY_WORSENING: "بدترشدن سریع وضعیت پوست سر",
    HairSafetySignalCode.SERIOUS_PRODUCT_REACTION: "واکنش شدید به محصول",
    HairSafetySignalCode.DIAGNOSED_SCALP_CONDITION: ("بیماری تشخیص‌داده‌شده پوست سر"),
    HairSafetySignalCode.RECENT_SCALP_PROCEDURE: (
        "عمل یا اقدام درمانی اخیر روی پوست سر"
    ),
    HairSafetySignalCode.OTHER_WARNING_SIGN: "نشانه هشداردهنده گزارش‌شده",
}

EXPLICIT_ONLY_TRAIT_NAMES = frozenset(
    {
        "secondary_concerns",
        "is_color_treated",
        "is_bleached",
        "heat_styling_frequency",
        "scalp_symptoms",
        "hair_loss_pattern",
        "special_considerations",
        "fragrance_preference",
        "budget_maximum",
    }
)


class HairAssessmentDraft(StrictModel):
    hair_type: HairTypeTrait
    scalp_type: ScalpTypeTrait
    primary_concern: PrimaryConcernTrait
    secondary_concerns: SecondaryConcernsTrait
    is_color_treated: BooleanTrait
    is_bleached: BooleanTrait
    heat_styling_frequency: HeatStylingFrequencyTrait
    scalp_symptoms: ScalpSymptomsTrait
    hair_loss_pattern: HairLossPatternTrait
    special_considerations: SpecialConsiderationsTrait
    fragrance_preference: FragrancePreferenceTrait
    budget_maximum: BudgetMaximumTrait
    medical_safety: MedicalSafety

    @model_validator(mode="after")
    def validate_and_normalize_traits(self) -> HairAssessmentDraft:
        trait_names = (
            "hair_type",
            "scalp_type",
            "primary_concern",
            "secondary_concerns",
            "is_color_treated",
            "is_bleached",
            "heat_styling_frequency",
            "scalp_symptoms",
            "hair_loss_pattern",
            "special_considerations",
            "fragrance_preference",
            "budget_maximum",
        )

        for name in trait_names:
            trait = getattr(self, name)
            trait.evidence = trait.evidence.strip()[:300]

            if trait.value is None:
                trait.confidence = 0
                trait.source = TraitSource.UNKNOWN
                trait.evidence = ""
            elif (
                name in EXPLICIT_ONLY_TRAIT_NAMES
                and trait.source is not TraitSource.EXPLICIT
            ):
                # The prompt is not a trust boundary. Facts such as pregnancy,
                # allergies, symptoms, treatments, and budget must never affect
                # downstream rules when the model merely inferred them.
                trait.value = None
                trait.confidence = 0
                trait.source = TraitSource.UNKNOWN
                trait.evidence = ""
            elif trait.source is TraitSource.UNKNOWN:
                raise ValueError(f"{name} cannot have a value with UNKNOWN source")

        if self.is_color_treated.value is False:
            self.is_bleached = BooleanTrait(
                value=None,
                confidence=0,
                source=TraitSource.UNKNOWN,
                evidence="",
            )
        elif self.is_color_treated.value is None and self.is_bleached.value is True:
            self.is_color_treated = BooleanTrait(
                value=True,
                confidence=self.is_bleached.confidence,
                source=TraitSource.EXPLICIT,
                evidence=self.is_bleached.evidence,
            )

        if self.secondary_concerns.value is not None:
            self.secondary_concerns.value = list(
                dict.fromkeys(
                    concern
                    for concern in self.secondary_concerns.value
                    if concern != self.primary_concern.value
                )
            )
        if self.scalp_symptoms.value is not None:
            self.scalp_symptoms.value = list(dict.fromkeys(self.scalp_symptoms.value))
        if self.special_considerations.value is not None:
            self.special_considerations.value = list(
                dict.fromkeys(self.special_considerations.value)
            )

        cleared = set(self.medical_safety.cleared_signals)
        signals_by_code: dict[HairSafetySignalCode, SafetySignal] = {}
        for signal in self.medical_safety.signals:
            if signal.code in cleared:
                continue

            signal.evidence = signal.evidence.strip()[:300]
            if not signal.evidence:
                raise ValueError(
                    f"Safety signal {signal.code} requires grounded evidence"
                )
            signals_by_code[signal.code] = signal

        def add_signal(code: HairSafetySignalCode, evidence: str) -> None:
            if code not in signals_by_code:
                signals_by_code[code] = SafetySignal(
                    code=code,
                    confidence=1,
                    source=KnownTraitSource.EXPLICIT,
                    evidence=evidence[:300],
                )

        if self.hair_loss_pattern.value is HairLossPattern.SUDDEN_DIFFUSE:
            add_signal(
                HairSafetySignalCode.SUDDEN_OR_SEVERE_HAIR_LOSS,
                self.hair_loss_pattern.evidence or "ریزش ناگهانی گزارش شده است",
            )
        if self.hair_loss_pattern.value is HairLossPattern.PATCHY:
            add_signal(
                HairSafetySignalCode.PATCHY_HAIR_LOSS,
                self.hair_loss_pattern.evidence or "ریزش تکه‌ای گزارش شده است",
            )
        if (
            self.scalp_symptoms.value
            and ScalpSymptom.OPEN_SORE_OR_BLEEDING in self.scalp_symptoms.value
        ):
            add_signal(
                HairSafetySignalCode.OPEN_SORE_OR_BLEEDING,
                self.scalp_symptoms.evidence or "زخم یا خون‌ریزی گزارش شده است",
            )
        if (
            self.scalp_symptoms.value
            and ScalpSymptom.PUS_OR_INFECTION in self.scalp_symptoms.value
        ):
            add_signal(
                HairSafetySignalCode.PUS_OR_INFECTION,
                self.scalp_symptoms.evidence or "ترشح یا نشانه عفونت گزارش شده است",
            )
        if (
            self.scalp_symptoms.value
            and ScalpSymptom.TENDERNESS_OR_PAIN in self.scalp_symptoms.value
        ):
            add_signal(
                HairSafetySignalCode.INTENSE_PAIN_OR_BURNING,
                self.scalp_symptoms.evidence
                or "درد یا حساسیت قابل‌توجه پوست سر گزارش شده است",
            )
        if (
            self.special_considerations.value
            and SpecialConsideration.DIAGNOSED_SCALP_CONDITION
            in self.special_considerations.value
        ):
            add_signal(
                HairSafetySignalCode.DIAGNOSED_SCALP_CONDITION,
                self.special_considerations.evidence
                or "بیماری تشخیص‌داده‌شده پوست سر گزارش شده است",
            )
        if (
            self.special_considerations.value
            and SpecialConsideration.RECENT_SCALP_PROCEDURE
            in self.special_considerations.value
        ):
            add_signal(
                HairSafetySignalCode.RECENT_SCALP_PROCEDURE,
                self.special_considerations.evidence
                or "اقدام درمانی اخیر پوست سر گزارش شده است",
            )

        self.medical_safety.signals = list(signals_by_code.values())
        self.medical_safety.cleared_signals = list(
            dict.fromkeys(self.medical_safety.cleared_signals)
        )
        self.medical_safety.requires_professional_review = bool(
            self.medical_safety.signals
        )
        self.medical_safety.reason = "، ".join(
            SAFETY_REASON_LABELS[signal.code] for signal in self.medical_safety.signals
        )[:500]

        return self


class TranscriptTurn(StrictModel):
    user_message: Annotated[str, Field(min_length=1, max_length=2_000)]
    assistant_message: Annotated[str, Field(min_length=1, max_length=4_000)]


class ExtractionRequest(StrictModel):
    schema_version: Literal[SCHEMA_VERSION]
    prompt_version: Literal[PROMPT_VERSION]
    draft: HairAssessmentDraft
    transcript: Annotated[list[TranscriptTurn], Field(max_length=12)]
    user_message: Annotated[str, Field(min_length=1, max_length=2_000)]
    safety_identifier_seed: Annotated[str, Field(min_length=1, max_length=200)]
    next_question_hint: Annotated[str | None, Field(max_length=500)] = None


class GeminiExtractionEnvelope(StrictModel):
    draft: HairAssessmentDraft
    assistant_reply: Annotated[str | None, Field(max_length=1_500)] = None


class ExtractionResponse(StrictModel):
    schema_version: Literal[SCHEMA_VERSION]
    prompt_version: Literal[PROMPT_VERSION]
    draft: HairAssessmentDraft
    model: Annotated[str, Field(min_length=1, max_length=200)]
    response_id: Annotated[str, Field(min_length=1, max_length=200)]
    assistant_reply: Annotated[str | None, Field(max_length=1_500)] = None


class HealthResponse(StrictModel):
    status: Literal["ok"]
    service: Literal["routinob-hair-assessment-ai"]
    configured: bool
