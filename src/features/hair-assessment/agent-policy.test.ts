import assert from "node:assert/strict";
import test from "node:test";
import {
  agentDraftToAnswers,
  confirmAgentDraft,
  createEmptyAgentDraft,
  getResolvedAgentFieldCount,
  isAgentDraftReady,
  mergeAgentDrafts,
  parseStoredAgentDraft,
  type AgentFieldKey,
  type HairAssessmentAgentDraft,
} from "./agent-schema";
import {
  applyDirectAgentAnswer,
  buildAgentAssistantMessage,
  getAgentProgress,
  getNextAgentQuestion,
  tryBuildSmallTalkReply,
} from "./agent-question-policy";

type DirectAnswer = readonly [AgentFieldKey, string, string];

function answerDirectly(
  draft: HairAssessmentAgentDraft,
  answers: DirectAnswer[],
) {
  return answers.reduce((current, [field, value, evidence]) => {
    const updated = applyDirectAgentAnswer(
      current,
      field,
      value,
      evidence,
    );
    assert.ok(updated, `${field} should accept ${value}`);
    return updated;
  }, draft);
}

const commonAnswers: DirectAnswer[] = [
  ["scalpSymptoms", "NONE", "هیچ علامتی ندارم"],
  ["hairType", "WAVY", "موهایم موج‌دار است"],
  ["scalpType", "OILY", "ریشه زود چرب می‌شود"],
  ["primaryConcern", "FRIZZ", "اولویت من وز مو است"],
  ["secondaryConcerns", "NONE", "دغدغه دیگری ندارم"],
  ["isColorTreated", "false", "مو رنگ نشده است"],
  ["heatStylingFrequency", "RARELY_OR_NEVER", "به‌ندرت حرارت می‌دهم"],
  ["specialConsiderations", "NONE", "شرایط ویژه‌ای ندارم"],
  [
    "fragrancePreference",
    "AVOID_STRONG_FRAGRANCE",
    "رایحه قوی حذف شود",
  ],
  ["budgetMaximum", "500000", "تا ۵۰۰ هزار تومان"],
];

test("starts with an open description instead of a fixed questionnaire", () => {
  const draft = createEmptyAgentDraft();
  const question = getNextAgentQuestion(draft, false);

  assert.equal(question?.field, "OVERVIEW");
  assert.equal(question?.quickReplies.length, 0);
  assert.equal(getAgentProgress(draft), 0);
});

test("starts guided follow-up with the broad safety screen", () => {
  const question = getNextAgentQuestion(createEmptyAgentDraft(), true);

  assert.equal(question?.field, "scalpSymptoms");
  assert.ok(
    question?.quickReplies.some((reply) => reply.value === "NONE"),
  );
});

test("records the ordinary adaptive path without asking irrelevant branches", () => {
  const draft = answerDirectly(createEmptyAgentDraft(), commonAnswers);

  assert.equal(isAgentDraftReady(draft), true);
  assert.equal(getResolvedAgentFieldCount(draft), 10);
  assert.equal(getAgentProgress(draft), 100);
  assert.deepEqual(agentDraftToAnswers(draft), {
    assessmentVersion: 2,
    hairType: "WAVY",
    scalpType: "OILY",
    primaryConcern: "FRIZZ",
    secondaryConcerns: [],
    isColorTreated: false,
    isBleached: false,
    heatStylingFrequency: "RARELY_OR_NEVER",
    scalpSymptoms: [],
    hairLossPattern: null,
    specialConsiderations: [],
    fragrancePreference: "AVOID_STRONG_FRAGRANCE",
    budgetMaximum: 500_000,
    safetySignals: [],
    requiresProfessionalReview: false,
    professionalReviewReason: null,
    requiresIngredientReview: false,
  });
});

test("asks bleach and hair-loss follow-ups only when they become relevant", () => {
  let colored = answerDirectly(
    createEmptyAgentDraft(),
    commonAnswers.map((answer) =>
      answer[0] === "isColorTreated"
        ? (["isColorTreated", "true", "مو رنگ و روشن شده است"] as const)
        : answer,
    ),
  );

  assert.equal(isAgentDraftReady(colored), false);
  assert.equal(getNextAgentQuestion(colored, true)?.field, "isBleached");
  colored = answerDirectly(colored, [
    ["isBleached", "true", "دکلره شده است"],
  ]);
  assert.equal(isAgentDraftReady(colored), true);

  let hairLoss = answerDirectly(
    createEmptyAgentDraft(),
    commonAnswers.map((answer) =>
      answer[0] === "primaryConcern"
        ? (["primaryConcern", "HAIR_LOSS", "ریزش اولویت اصلی است"] as const)
        : answer,
    ),
  );

  assert.equal(isAgentDraftReady(hairLoss), false);
  assert.equal(getNextAgentQuestion(hairLoss, true)?.field, "hairLossPattern");
  hairLoss = answerDirectly(hairLoss, [
    ["hairLossPattern", "GRADUAL_DIFFUSE", "تدریجی و پراکنده است"],
  ]);
  assert.equal(isAgentDraftReady(hairLoss), true);
});

test("rejects unsupported direct values", () => {
  const draft = createEmptyAgentDraft();

  assert.equal(
    applyDirectAgentAnswer(draft, "hairType", "COILY", "نامعتبر"),
    null,
  );
  assert.equal(
    applyDirectAgentAnswer(draft, "budgetMaximum", "-100", "نامعتبر"),
    null,
  );
  assert.equal(
    applyDirectAgentAnswer(
      draft,
      "specialConsiderations",
      "UNSUPPORTED",
      "نامعتبر",
    ),
    null,
  );
});

test("preserves known values when extraction has no new evidence", () => {
  const current = applyDirectAgentAnswer(
    createEmptyAgentDraft(),
    "hairType",
    "CURLY",
    "موهایم فر است",
  )!;
  const extracted = createEmptyAgentDraft();
  extracted.scalpType = {
    value: "DRY",
    confidence: 0.86,
    source: "INFERRED",
    evidence: "احساس کشیدگی پوست سر",
  };

  const merged = mergeAgentDrafts(current, extracted);

  assert.equal(merged.hairType.value, "CURLY");
  assert.equal(merged.scalpType.value, "DRY");
});

test("lets explicit corrections replace an earlier value", () => {
  const current = applyDirectAgentAnswer(
    createEmptyAgentDraft(),
    "scalpType",
    "DRY",
    "فکر می‌کردم خشک است",
  )!;
  const correction = createEmptyAgentDraft();
  correction.scalpType = {
    value: "OILY",
    confidence: 1,
    source: "EXPLICIT",
    evidence: "اصلاح کرد که ریشه‌ها زود چرب می‌شوند",
  };

  const merged = mergeAgentDrafts(current, correction);

  assert.equal(merged.scalpType.value, "OILY");
  assert.equal(merged.scalpType.source, "EXPLICIT");
});

test("derives and retains a professional-review signal from a rare danger sign", () => {
  const flagged = answerDirectly(createEmptyAgentDraft(), [
    [
      "scalpSymptoms",
      "OPEN_SORE_OR_BLEEDING",
      "روی پوست سر زخم و خون‌ریزی دارم",
    ],
  ]);

  assert.equal(flagged.medicalSafety.requiresProfessionalReview, true);
  assert.deepEqual(
    flagged.medicalSafety.signals.map((signal) => signal.code),
    ["OPEN_SORE_OR_BLEEDING"],
  );

  const merged = mergeAgentDrafts(flagged, createEmptyAgentDraft());
  assert.equal(merged.medicalSafety.requiresProfessionalReview, true);
  assert.match(merged.medicalSafety.reason, /زخم/);
});

test("lets the user clear a model-only warning but not contradict a confirmed symptom", () => {
  const modelOnlyWarning = createEmptyAgentDraft();
  modelOnlyWarning.medicalSafety.signals = [
    {
      code: "RAPIDLY_WORSENING",
      confidence: 0.9,
      source: "EXPLICIT",
      evidence: "برداشت اولیه از بدترشدن علائم",
    },
  ];

  const baseAnswers = {
    assessmentVersion: 2,
    hairType: "WAVY" as const,
    scalpType: "NORMAL" as const,
    primaryConcern: "FRIZZ" as const,
    secondaryConcerns: [],
    isColorTreated: false,
    isBleached: false,
    heatStylingFrequency: "RARELY_OR_NEVER" as const,
    scalpSymptoms: [],
    hairLossPattern: null,
    specialConsiderations: [],
    fragrancePreference: "NO_PREFERENCE" as const,
    budgetMaximum: 500_000,
    safetySignals: [],
  };
  const corrected = confirmAgentDraft(modelOnlyWarning, baseAnswers);

  assert.equal(corrected.medicalSafety.requiresProfessionalReview, false);

  const woundDraft = answerDirectly(createEmptyAgentDraft(), [
    [
      "scalpSymptoms",
      "OPEN_SORE_OR_BLEEDING",
      "زخم باز روی پوست سر وجود دارد",
    ],
  ]);
  const contradictory = confirmAgentDraft(woundDraft, {
    ...baseAnswers,
    scalpSymptoms: ["OPEN_SORE_OR_BLEEDING"],
  });

  assert.equal(
    contradictory.medicalSafety.requiresProfessionalReview,
    true,
  );
  assert.ok(
    contradictory.medicalSafety.signals.some(
      (signal) => signal.code === "OPEN_SORE_OR_BLEEDING",
    ),
  );
});

test("treats meaningful scalp pain as a deterministic safety signal", () => {
  const flagged = answerDirectly(createEmptyAgentDraft(), [
    [
      "scalpSymptoms",
      "TENDERNESS_OR_PAIN",
      "پوست سر درد قابل‌توجه دارد",
    ],
  ]);

  assert.equal(flagged.medicalSafety.requiresProfessionalReview, true);
  assert.ok(
    flagged.medicalSafety.signals.some(
      (signal) => signal.code === "INTENSE_PAIN_OR_BURNING",
    ),
  );
});

test("upgrades persisted v1 drafts instead of silently discarding them", () => {
  const known = <T>(value: T) => ({
    value,
    confidence: 1,
    source: "EXPLICIT" as const,
    evidence: "پاسخ قبلی",
  });
  const upgraded = parseStoredAgentDraft({
    hairType: known("STRAIGHT"),
    scalpType: known("NORMAL"),
    primaryConcern: known("DRYNESS"),
    isColorTreated: known(false),
    fragrancePreference: known("NO_PREFERENCE"),
    budgetMaximum: known(400_000),
    medicalSafety: {
      requiresProfessionalReview: false,
      reason: "",
    },
  });

  assert.equal(upgraded.hairType.value, "STRAIGHT");
  assert.equal(upgraded.budgetMaximum.value, 400_000);
  assert.equal(upgraded.secondaryConcerns.value, null);
  assert.equal(isAgentDraftReady(upgraded), false);
});

test("marks confirmation values as explicit and safely derives review flags", () => {
  const draft = createEmptyAgentDraft();
  const confirmed = confirmAgentDraft(draft, {
    assessmentVersion: 2,
    hairType: "STRAIGHT",
    scalpType: "NORMAL",
    primaryConcern: "DAMAGE",
    secondaryConcerns: ["DRYNESS"],
    isColorTreated: true,
    isBleached: true,
    heatStylingFrequency: "THREE_PLUS_WEEKLY",
    scalpSymptoms: [],
    hairLossPattern: null,
    specialConsiderations: ["KNOWN_INGREDIENT_REACTION"],
    fragrancePreference: "NO_PREFERENCE",
    budgetMaximum: 750_000,
  });

  assert.equal(isAgentDraftReady(confirmed), true);
  assert.equal(confirmed.primaryConcern.source, "EXPLICIT");
  assert.equal(confirmed.primaryConcern.confidence, 1);
  assert.equal(confirmed.primaryConcern.evidence, "تأیید نهایی کاربر");
  assert.equal(
    agentDraftToAnswers(confirmed)?.requiresIngredientReview,
    true,
  );
});

test("responds warmly to greetings and small talk without forcing beauty questions", () => {
  const draft = createEmptyAgentDraft();

  const greetingReply = tryBuildSmallTalkReply("سلام خوبی؟", draft, false);
  assert.ok(greetingReply);
  assert.match(greetingReply, /سلام/);
  assert.doesNotMatch(greetingReply, /زخم یا خون‌ریزی/);

  const thanksReply = tryBuildSmallTalkReply("مرسی ممنونم", draft, false);
  assert.ok(thanksReply);
  assert.match(thanksReply, /خواهش/);
});

test("never intercepts hair facts, budget numbers, or yes/no answers as small talk", () => {
  const draft = createEmptyAgentDraft();

  assert.equal(
    tryBuildSmallTalkReply("سلام خوبی؟ موهام خیلی وز و خشکه", draft, false),
    null,
  );
  assert.equal(
    tryBuildSmallTalkReply("سلام، بودجم ۵۰۰ هزار تومنه", draft, false),
    null,
  );
  assert.equal(tryBuildSmallTalkReply("بله", draft, true), null);
  assert.equal(tryBuildSmallTalkReply("خیر", draft, true), null);
});

test("builds warm natural fallback messages instead of robotic field lists", () => {
  const empty = createEmptyAgentDraft();
  const updated = applyDirectAgentAnswer(
    empty,
    "scalpSymptoms",
    "NONE",
    "هیچ علامتی ندارم",
  )!;
  const message = buildAgentAssistantMessage(updated, empty, true);

  assert.doesNotMatch(message, /علائم و ایمنی پوست سر را متوجه شدم/);
  assert.ok(message.length > 10);
});
