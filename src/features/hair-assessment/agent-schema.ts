import { z } from "zod";
import {
  FRAGRANCE_PREFERENCES,
  HAIR_LOSS_PATTERNS,
  HAIR_SAFETY_SIGNALS,
  HAIR_TYPES,
  HEAT_STYLING_FREQUENCIES,
  PRIMARY_CONCERNS,
  SCALP_SYMPTOMS,
  SCALP_TYPES,
  SPECIAL_CONSIDERATIONS,
  type AssessmentAnswers,
  type HairSafetySignal,
} from "./types";

export const HAIR_ASSESSMENT_AGENT_SCHEMA_VERSION = "hair-assessment.v2";
export const HAIR_ASSESSMENT_AGENT_PROMPT_VERSION =
  "hair-assessment-agent.v2";
export const DEFAULT_HAIR_ASSESSMENT_MODEL = "gemini-3.5-flash-lite";
export const MIN_TRAIT_CONFIDENCE = 0.72;

export const AGENT_FIELD_KEYS = [
  "scalpSymptoms",
  "hairType",
  "scalpType",
  "primaryConcern",
  "secondaryConcerns",
  "hairLossPattern",
  "isColorTreated",
  "isBleached",
  "heatStylingFrequency",
  "specialConsiderations",
  "fragrancePreference",
  "budgetMaximum",
] as const;

export type AgentFieldKey = (typeof AGENT_FIELD_KEYS)[number];

const traitSourceSchema = z.enum(["EXPLICIT", "INFERRED", "UNKNOWN"]);
const knownTraitSourceSchema = z.enum(["EXPLICIT", "INFERRED"]);

function traitSchema<T extends z.ZodType>(valueSchema: T) {
  return z
    .object({
      value: valueSchema.nullable(),
      confidence: z.number().min(0).max(1),
      source: traitSourceSchema,
      evidence: z.string(),
    })
    .strict();
}

const safetySignalSchema = z
  .object({
    code: z.enum(HAIR_SAFETY_SIGNALS),
    confidence: z.number().min(0).max(1),
    source: knownTraitSourceSchema,
    evidence: z.string(),
  })
  .strict();

export const hairAssessmentAgentDraftSchema = z
  .object({
    hairType: traitSchema(z.enum(HAIR_TYPES)),
    scalpType: traitSchema(z.enum(SCALP_TYPES)),
    primaryConcern: traitSchema(z.enum(PRIMARY_CONCERNS)),
    secondaryConcerns: traitSchema(
      z.array(z.enum(PRIMARY_CONCERNS)).max(PRIMARY_CONCERNS.length),
    ),
    isColorTreated: traitSchema(z.boolean()),
    isBleached: traitSchema(z.boolean()),
    heatStylingFrequency: traitSchema(
      z.enum(HEAT_STYLING_FREQUENCIES),
    ),
    scalpSymptoms: traitSchema(
      z.array(z.enum(SCALP_SYMPTOMS)).max(SCALP_SYMPTOMS.length),
    ),
    hairLossPattern: traitSchema(z.enum(HAIR_LOSS_PATTERNS)),
    specialConsiderations: traitSchema(
      z
        .array(z.enum(SPECIAL_CONSIDERATIONS))
        .max(SPECIAL_CONSIDERATIONS.length),
    ),
    fragrancePreference: traitSchema(z.enum(FRAGRANCE_PREFERENCES)),
    budgetMaximum: traitSchema(
      z.number().finite().positive().max(1_000_000_000),
    ),
    medicalSafety: z
      .object({
        signals: z.array(safetySignalSchema).max(HAIR_SAFETY_SIGNALS.length),
        clearedSignals: z
          .array(z.enum(HAIR_SAFETY_SIGNALS))
          .max(HAIR_SAFETY_SIGNALS.length),
        requiresProfessionalReview: z.boolean(),
        reason: z.string(),
      })
      .strict(),
  })
  .strict();

const legacyV1DraftSchema = z
  .object({
    hairType: traitSchema(z.enum(HAIR_TYPES)),
    scalpType: traitSchema(z.enum(SCALP_TYPES)),
    primaryConcern: traitSchema(z.enum(PRIMARY_CONCERNS)),
    isColorTreated: traitSchema(z.boolean()),
    fragrancePreference: traitSchema(z.enum(FRAGRANCE_PREFERENCES)),
    budgetMaximum: traitSchema(
      z.number().finite().positive().max(1_000_000_000),
    ),
    medicalSafety: z
      .object({
        requiresProfessionalReview: z.boolean(),
        reason: z.string(),
      })
      .strict(),
  })
  .strict();

export type HairAssessmentAgentDraft = z.infer<
  typeof hairAssessmentAgentDraftSchema
>;

export const hairAssessmentAgentExtractionSchema =
  hairAssessmentAgentDraftSchema;

type AgentTrait<T> = {
  value: T | null;
  confidence: number;
  source: "EXPLICIT" | "INFERRED" | "UNKNOWN";
  evidence: string;
};

const explicitOnlyFields = new Set<AgentFieldKey>([
  "secondaryConcerns",
  "hairLossPattern",
  "isColorTreated",
  "isBleached",
  "heatStylingFrequency",
  "scalpSymptoms",
  "specialConsiderations",
  "fragrancePreference",
  "budgetMaximum",
]);

const safetyReasonLabels: Record<HairSafetySignal, string> = {
  SUDDEN_OR_SEVERE_HAIR_LOSS: "ریزش ناگهانی یا شدید",
  PATCHY_HAIR_LOSS: "ریزش تکه‌ای",
  OPEN_SORE_OR_BLEEDING: "زخم باز یا خون‌ریزی پوست سر",
  PUS_OR_INFECTION: "نشانه‌های احتمالی عفونت یا ترشح",
  INTENSE_PAIN_OR_BURNING: "درد یا سوزش شدید",
  RAPIDLY_WORSENING: "بدترشدن سریع وضعیت پوست سر",
  SERIOUS_PRODUCT_REACTION: "واکنش شدید به محصول",
  DIAGNOSED_SCALP_CONDITION: "بیماری تشخیص‌داده‌شده پوست سر",
  RECENT_SCALP_PROCEDURE: "عمل یا اقدام درمانی اخیر روی پوست سر",
  OTHER_WARNING_SIGN: "نشانه هشداردهنده گزارش‌شده",
};

export function createEmptyAgentDraft(): HairAssessmentAgentDraft {
  const unknownTrait = <T>(): AgentTrait<T> => ({
    value: null,
    confidence: 0,
    source: "UNKNOWN",
    evidence: "",
  });

  return {
    hairType: unknownTrait(),
    scalpType: unknownTrait(),
    primaryConcern: unknownTrait(),
    secondaryConcerns: unknownTrait(),
    isColorTreated: unknownTrait(),
    isBleached: unknownTrait(),
    heatStylingFrequency: unknownTrait(),
    scalpSymptoms: unknownTrait(),
    hairLossPattern: unknownTrait(),
    specialConsiderations: unknownTrait(),
    fragrancePreference: unknownTrait(),
    budgetMaximum: unknownTrait(),
    medicalSafety: {
      signals: [],
      clearedSignals: [],
      requiresProfessionalReview: false,
      reason: "",
    },
  };
}

function normalizeTrait<T>(trait: AgentTrait<T>): AgentTrait<T> {
  if (trait.value === null) {
    return {
      ...trait,
      confidence: 0,
      source: "UNKNOWN",
      evidence: "",
    };
  }

  return {
    ...trait,
    confidence: Math.min(1, Math.max(0, trait.confidence)),
    evidence: trait.evidence.trim().slice(0, 300),
  };
}

function uniqueValues<T>(values: T[]) {
  return [...new Set(values)];
}

function addSafetySignal(
  signals: HairAssessmentAgentDraft["medicalSafety"]["signals"],
  code: HairSafetySignal,
  evidence: string,
) {
  if (signals.some((signal) => signal.code === code)) return;
  signals.push({
    code,
    confidence: 1,
    source: "EXPLICIT",
    evidence,
  });
}

function normalizeMedicalSafety(
  draft: Omit<HairAssessmentAgentDraft, "medicalSafety"> & {
    medicalSafety: HairAssessmentAgentDraft["medicalSafety"];
  },
) {
  const cleared = new Set(draft.medicalSafety.clearedSignals);
  const signals = draft.medicalSafety.signals
    .filter((signal) => !cleared.has(signal.code))
    .map((signal) => ({
      ...signal,
      confidence: Math.min(1, Math.max(0, signal.confidence)),
      evidence: signal.evidence.trim().slice(0, 300),
    }));

  if (draft.hairLossPattern.value === "SUDDEN_DIFFUSE") {
    addSafetySignal(
      signals,
      "SUDDEN_OR_SEVERE_HAIR_LOSS",
      draft.hairLossPattern.evidence || "ریزش ناگهانی گزارش شده است",
    );
  }
  if (draft.hairLossPattern.value === "PATCHY") {
    addSafetySignal(
      signals,
      "PATCHY_HAIR_LOSS",
      draft.hairLossPattern.evidence || "ریزش تکه‌ای گزارش شده است",
    );
  }
  if (draft.scalpSymptoms.value?.includes("OPEN_SORE_OR_BLEEDING")) {
    addSafetySignal(
      signals,
      "OPEN_SORE_OR_BLEEDING",
      draft.scalpSymptoms.evidence || "زخم یا خون‌ریزی گزارش شده است",
    );
  }
  if (draft.scalpSymptoms.value?.includes("PUS_OR_INFECTION")) {
    addSafetySignal(
      signals,
      "PUS_OR_INFECTION",
      draft.scalpSymptoms.evidence || "ترشح یا نشانه عفونت گزارش شده است",
    );
  }
  if (draft.scalpSymptoms.value?.includes("TENDERNESS_OR_PAIN")) {
    addSafetySignal(
      signals,
      "INTENSE_PAIN_OR_BURNING",
      draft.scalpSymptoms.evidence ||
        "درد یا حساسیت قابل‌توجه پوست سر گزارش شده است",
    );
  }
  if (
    draft.specialConsiderations.value?.includes(
      "DIAGNOSED_SCALP_CONDITION",
    )
  ) {
    addSafetySignal(
      signals,
      "DIAGNOSED_SCALP_CONDITION",
      draft.specialConsiderations.evidence ||
        "بیماری تشخیص‌داده‌شده پوست سر گزارش شده است",
    );
  }
  if (
    draft.specialConsiderations.value?.includes("RECENT_SCALP_PROCEDURE")
  ) {
    addSafetySignal(
      signals,
      "RECENT_SCALP_PROCEDURE",
      draft.specialConsiderations.evidence ||
        "اقدام درمانی اخیر پوست سر گزارش شده است",
    );
  }

  const uniqueSignals = [
    ...new Map(signals.map((signal) => [signal.code, signal])).values(),
  ];

  return {
    signals: uniqueSignals,
    clearedSignals: uniqueValues(draft.medicalSafety.clearedSignals),
    requiresProfessionalReview: uniqueSignals.length > 0,
    reason: uniqueSignals
      .map((signal) => safetyReasonLabels[signal.code])
      .join("، ")
      .slice(0, 500),
  };
}

export function normalizeAgentDraft(
  draft: HairAssessmentAgentDraft,
): HairAssessmentAgentDraft {
  const primaryConcern = normalizeTrait(draft.primaryConcern);
  const secondaryConcerns = normalizeTrait(draft.secondaryConcerns);

  if (secondaryConcerns.value) {
    secondaryConcerns.value = uniqueValues(secondaryConcerns.value).filter(
      (concern) => concern !== primaryConcern.value,
    );
  }

  const normalized = {
    hairType: normalizeTrait(draft.hairType),
    scalpType: normalizeTrait(draft.scalpType),
    primaryConcern,
    secondaryConcerns,
    isColorTreated: normalizeTrait(draft.isColorTreated),
    isBleached: normalizeTrait(draft.isBleached),
    heatStylingFrequency: normalizeTrait(draft.heatStylingFrequency),
    scalpSymptoms: normalizeTrait(draft.scalpSymptoms),
    hairLossPattern: normalizeTrait(draft.hairLossPattern),
    specialConsiderations: normalizeTrait(draft.specialConsiderations),
    fragrancePreference: normalizeTrait(draft.fragrancePreference),
    budgetMaximum: normalizeTrait({
      ...draft.budgetMaximum,
      value:
        draft.budgetMaximum.value === null
          ? null
          : Math.round(draft.budgetMaximum.value),
    }),
    medicalSafety: draft.medicalSafety,
  } satisfies HairAssessmentAgentDraft;

  if (normalized.scalpSymptoms.value) {
    normalized.scalpSymptoms.value = uniqueValues(
      normalized.scalpSymptoms.value,
    );
  }
  if (normalized.specialConsiderations.value) {
    normalized.specialConsiderations.value = uniqueValues(
      normalized.specialConsiderations.value,
    );
  }

  return {
    ...normalized,
    medicalSafety: normalizeMedicalSafety(normalized),
  };
}

function upgradeLegacyV1Draft(
  legacy: z.infer<typeof legacyV1DraftSchema>,
): HairAssessmentAgentDraft {
  const upgraded = createEmptyAgentDraft();
  upgraded.hairType = legacy.hairType;
  upgraded.scalpType = legacy.scalpType;
  upgraded.primaryConcern = legacy.primaryConcern;
  upgraded.isColorTreated = legacy.isColorTreated;
  upgraded.fragrancePreference = legacy.fragrancePreference;
  upgraded.budgetMaximum = legacy.budgetMaximum;

  if (legacy.medicalSafety.requiresProfessionalReview) {
    upgraded.medicalSafety.signals = [
      {
        code: "OTHER_WARNING_SIGN",
        confidence: 1,
        source: "EXPLICIT",
        evidence:
          legacy.medicalSafety.reason || "هشدار ثبت‌شده در ارزیابی قبلی",
      },
    ];
  }

  return normalizeAgentDraft(upgraded);
}

export function parseStoredAgentDraft(value: unknown): HairAssessmentAgentDraft {
  const parsed = hairAssessmentAgentDraftSchema.safeParse(value);
  if (parsed.success) return normalizeAgentDraft(parsed.data);

  const legacy = legacyV1DraftSchema.safeParse(value);
  return legacy.success
    ? upgradeLegacyV1Draft(legacy.data)
    : createEmptyAgentDraft();
}

function valuesEqual(first: unknown, second: unknown) {
  return JSON.stringify(first) === JSON.stringify(second);
}

export function mergeAgentDrafts(
  current: HairAssessmentAgentDraft,
  extracted: HairAssessmentAgentDraft,
): HairAssessmentAgentDraft {
  const normalized = normalizeAgentDraft(extracted);
  const mergeTrait = <T>(
    previous: AgentTrait<T>,
    next: AgentTrait<T>,
  ): AgentTrait<T> => {
    if (next.value === null) return previous;
    if (
      previous.value !== null &&
      !valuesEqual(previous.value, next.value) &&
      previous.source === "EXPLICIT" &&
      (next.source !== "EXPLICIT" || next.confidence < 0.95)
    ) {
      return previous;
    }
    return next;
  };

  const cleared = new Set(normalized.medicalSafety.clearedSignals);
  const mergedSignals = [
    ...current.medicalSafety.signals.filter(
      (signal) => !cleared.has(signal.code),
    ),
    ...normalized.medicalSafety.signals,
  ];

  return normalizeAgentDraft({
    hairType: mergeTrait(current.hairType, normalized.hairType),
    scalpType: mergeTrait(current.scalpType, normalized.scalpType),
    primaryConcern: mergeTrait(
      current.primaryConcern,
      normalized.primaryConcern,
    ),
    secondaryConcerns: mergeTrait(
      current.secondaryConcerns,
      normalized.secondaryConcerns,
    ),
    isColorTreated: mergeTrait(
      current.isColorTreated,
      normalized.isColorTreated,
    ),
    isBleached: mergeTrait(current.isBleached, normalized.isBleached),
    heatStylingFrequency: mergeTrait(
      current.heatStylingFrequency,
      normalized.heatStylingFrequency,
    ),
    scalpSymptoms: mergeTrait(
      current.scalpSymptoms,
      normalized.scalpSymptoms,
    ),
    hairLossPattern: mergeTrait(
      current.hairLossPattern,
      normalized.hairLossPattern,
    ),
    specialConsiderations: mergeTrait(
      current.specialConsiderations,
      normalized.specialConsiderations,
    ),
    fragrancePreference: mergeTrait(
      current.fragrancePreference,
      normalized.fragrancePreference,
    ),
    budgetMaximum: mergeTrait(
      current.budgetMaximum,
      normalized.budgetMaximum,
    ),
    medicalSafety: {
      signals: mergedSignals,
      clearedSignals: [],
      requiresProfessionalReview: false,
      reason: "",
    },
  });
}

export function isAgentTraitResolved(
  trait: HairAssessmentAgentDraft[AgentFieldKey],
  field?: AgentFieldKey,
) {
  if (trait.value === null || trait.confidence < MIN_TRAIT_CONFIDENCE) {
    return false;
  }
  return !field || !explicitOnlyFields.has(field) || trait.source === "EXPLICIT";
}

function hasHairLossConcern(draft: HairAssessmentAgentDraft) {
  return (
    draft.primaryConcern.value === "HAIR_LOSS" ||
    draft.secondaryConcerns.value?.includes("HAIR_LOSS") === true
  );
}

export function getRequiredAgentFieldKeys(
  draft: HairAssessmentAgentDraft,
): AgentFieldKey[] {
  return AGENT_FIELD_KEYS.filter((field) => {
    if (field === "isBleached") {
      return draft.isColorTreated.value === true;
    }
    if (field === "hairLossPattern") {
      return hasHairLossConcern(draft);
    }
    return true;
  });
}

export function getResolvedAgentFieldCount(
  draft: HairAssessmentAgentDraft,
) {
  return getRequiredAgentFieldKeys(draft).filter((field) =>
    isAgentTraitResolved(draft[field], field),
  ).length;
}

export function isAgentDraftReady(draft: HairAssessmentAgentDraft) {
  const required = getRequiredAgentFieldKeys(draft);
  return required.every((field) =>
    isAgentTraitResolved(draft[field], field),
  );
}

export function agentDraftToAnswers(
  draft: HairAssessmentAgentDraft,
): AssessmentAnswers | null {
  const normalized = normalizeAgentDraft(draft);
  if (!isAgentDraftReady(normalized)) return null;

  const specialConsiderations =
    normalized.specialConsiderations.value ?? [];

  return {
    hairType: normalized.hairType.value!,
    scalpType: normalized.scalpType.value!,
    primaryConcern: normalized.primaryConcern.value!,
    isColorTreated: normalized.isColorTreated.value!,
    fragrancePreference: normalized.fragrancePreference.value!,
    budgetMaximum: normalized.budgetMaximum.value!,
    assessmentVersion: 2,
    secondaryConcerns: normalized.secondaryConcerns.value ?? [],
    isBleached:
      normalized.isColorTreated.value === true
        ? normalized.isBleached.value
        : false,
    heatStylingFrequency: normalized.heatStylingFrequency.value,
    scalpSymptoms: normalized.scalpSymptoms.value ?? [],
    hairLossPattern: hasHairLossConcern(normalized)
      ? normalized.hairLossPattern.value
      : null,
    specialConsiderations,
    safetySignals: normalized.medicalSafety.signals.map(
      (signal) => signal.code,
    ),
    requiresProfessionalReview:
      normalized.medicalSafety.requiresProfessionalReview,
    professionalReviewReason:
      normalized.medicalSafety.reason || null,
    requiresIngredientReview: specialConsiderations.some((item) =>
      [
        "KNOWN_INGREDIENT_REACTION",
        "PREGNANT_OR_BREASTFEEDING",
        "UNDER_12",
      ].includes(item),
    ),
  };
}

export function confirmAgentDraft(
  draft: HairAssessmentAgentDraft,
  answers: AssessmentAnswers,
): HairAssessmentAgentDraft {
  const confirmedTrait = <T>(value: T): AgentTrait<T> => ({
    value,
    confidence: 1,
    source: "EXPLICIT",
    evidence: "تأیید نهایی کاربر",
  });

  const selectedSafetySignals = new Set(
    answers.safetySignals ??
      draft.medicalSafety.signals.map((signal) => signal.code),
  );
  const confirmedSafetySignals =
    draft.medicalSafety.signals.filter((signal) =>
      selectedSafetySignals.has(signal.code),
    );

  for (const code of selectedSafetySignals) {
    if (!confirmedSafetySignals.some((signal) => signal.code === code)) {
      confirmedSafetySignals.push({
        code,
        confidence: 1,
        source: "EXPLICIT",
        evidence: "تأیید نهایی کاربر",
      });
    }
  }

  const confirmed = normalizeAgentDraft({
    hairType: confirmedTrait(answers.hairType),
    scalpType: confirmedTrait(answers.scalpType),
    primaryConcern: confirmedTrait(answers.primaryConcern),
    secondaryConcerns: confirmedTrait(answers.secondaryConcerns ?? []),
    isColorTreated: confirmedTrait(answers.isColorTreated),
    isBleached: confirmedTrait(
      answers.isColorTreated ? Boolean(answers.isBleached) : false,
    ),
    heatStylingFrequency: confirmedTrait(
      answers.heatStylingFrequency ?? "RARELY_OR_NEVER",
    ),
    scalpSymptoms: confirmedTrait(answers.scalpSymptoms ?? []),
    hairLossPattern:
      answers.hairLossPattern === null ||
      answers.hairLossPattern === undefined
        ? createEmptyAgentDraft().hairLossPattern
        : confirmedTrait(answers.hairLossPattern),
    specialConsiderations: confirmedTrait(
      answers.specialConsiderations ?? [],
    ),
    fragrancePreference: confirmedTrait(answers.fragrancePreference),
    budgetMaximum: confirmedTrait(answers.budgetMaximum),
    medicalSafety: {
      ...draft.medicalSafety,
      signals: confirmedSafetySignals.filter((signal) => {
        if (signal.code === "SUDDEN_OR_SEVERE_HAIR_LOSS") {
          return answers.hairLossPattern === "SUDDEN_DIFFUSE";
        }
        if (signal.code === "PATCHY_HAIR_LOSS") {
          return answers.hairLossPattern === "PATCHY";
        }
        if (signal.code === "OPEN_SORE_OR_BLEEDING") {
          return answers.scalpSymptoms?.includes(
            "OPEN_SORE_OR_BLEEDING",
          );
        }
        if (signal.code === "PUS_OR_INFECTION") {
          return answers.scalpSymptoms?.includes("PUS_OR_INFECTION");
        }
        if (signal.code === "INTENSE_PAIN_OR_BURNING") {
          return (
            answers.scalpSymptoms?.includes("TENDERNESS_OR_PAIN") ||
            answers.scalpSymptoms?.includes("REDNESS_OR_BURNING")
          );
        }
        if (signal.code === "DIAGNOSED_SCALP_CONDITION") {
          return answers.specialConsiderations?.includes(
            "DIAGNOSED_SCALP_CONDITION",
          );
        }
        if (signal.code === "RECENT_SCALP_PROCEDURE") {
          return answers.specialConsiderations?.includes(
            "RECENT_SCALP_PROCEDURE",
          );
        }
        return true;
      }),
      clearedSignals: [],
    },
  });

  return confirmed;
}
