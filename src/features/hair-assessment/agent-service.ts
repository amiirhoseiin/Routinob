import "server-only";

import {
  randomBytes,
} from "node:crypto";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { CurrentUser } from "@/features/auth/session";
import {
  canAccessHairAssessmentAgentSession,
  hashAgentAccessToken,
} from "./agent-access";
import {
  AGENT_FIELD_KEYS,
  HAIR_ASSESSMENT_AGENT_PROMPT_VERSION,
  HAIR_ASSESSMENT_AGENT_SCHEMA_VERSION,
  agentDraftToAnswers,
  confirmAgentDraft,
  createEmptyAgentDraft,
  isAgentDraftReady,
  mergeAgentDrafts,
  parseStoredAgentDraft,
  type AgentFieldKey,
  type HairAssessmentAgentDraft,
} from "./agent-schema";
import {
  AGENT_FIELD_LABELS,
  applyDirectAgentAnswer,
  buildAgentAssistantMessage,
  getAgentProgress,
  getNextAgentQuestion,
  tryBuildSmallTalkReply,
  type AgentQuestion,
} from "./agent-question-policy";
import {
  createAgentInputHash,
  extractHairAssessmentFromConversation,
  getHairAssessmentAgentBackend,
  warmHairAssessmentAiService,
  type AgentTranscriptTurn,
} from "./agent-ai-client";
import {
  saveHairAssessmentWithClient,
  type AssessmentSubject,
} from "./persistence";
import type { AssessmentAnswers } from "./types";

type StartAgentSubject = {
  careProfileId: string;
  newProfileName: string;
  relationshipLabel: string;
};

type DirectAgentAnswer = {
  field: AgentFieldKey;
  value: string;
};

type AgentSessionRecord = Prisma.HairAssessmentSessionGetPayload<{
  include: {
    turns: true;
    assessment: { select: { id: true } };
  };
}>;

export type HairAssessmentAgentMessageView = {
  id: string;
  role: "USER" | "ASSISTANT";
  content: string;
};

export type HairAssessmentAgentSessionView = {
  sessionId: string;
  status: "IN_PROGRESS" | "READY" | "COMPLETED";
  draft: HairAssessmentAgentDraft;
  progress: number;
  question: AgentQuestion | null;
  safetyNotice: string | null;
  messages: HairAssessmentAgentMessageView[];
  assessmentId: string | null;
};

export class HairAssessmentAgentAccessError extends Error {
  constructor() {
    super("Hair assessment session is not accessible.");
    this.name = "HairAssessmentAgentAccessError";
  }
}

export class HairAssessmentAgentStateError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "HairAssessmentAgentStateError";
  }
}

function asJson(value: unknown): Prisma.InputJsonValue {
  return value as Prisma.InputJsonValue;
}

function asStoredJson(value: unknown): Prisma.JsonValue {
  return value as Prisma.JsonValue;
}

function createConfirmedTrait<T>(value: T, evidence: string) {
  return {
    value,
    confidence: 1,
    source: "EXPLICIT" as const,
    evidence,
  };
}

function draftFromHairProfile(
  hairProfile:
    | {
        hairType: "STRAIGHT" | "WAVY" | "CURLY" | null;
        scalpType: "DRY" | "NORMAL" | "OILY" | null;
        primaryConcern:
          | "FRIZZ"
          | "DRYNESS"
          | "DANDRUFF"
          | "HAIR_LOSS"
          | "DAMAGE"
          | null;
        isColorTreated: boolean | null;
        fragrancePreference:
          | "NO_PREFERENCE"
          | "AVOID_STRONG_FRAGRANCE"
          | null;
        budgetMaximum: { toString(): string } | null;
        assessmentVersion: number;
        secondaryConcerns: (
          | "FRIZZ"
          | "DRYNESS"
          | "DANDRUFF"
          | "HAIR_LOSS"
          | "DAMAGE"
        )[];
        isBleached: boolean | null;
        heatStylingFrequency:
          | "RARELY_OR_NEVER"
          | "ONE_TO_TWO_WEEKLY"
          | "THREE_PLUS_WEEKLY"
          | null;
        scalpSymptoms: (
          | "ITCHING"
          | "FLAKING"
          | "REDNESS_OR_BURNING"
          | "TENDERNESS_OR_PAIN"
          | "OPEN_SORE_OR_BLEEDING"
          | "PUS_OR_INFECTION"
        )[];
        hairLossPattern:
          | "GRADUAL_DIFFUSE"
          | "SUDDEN_DIFFUSE"
          | "PATCHY"
          | "BREAKAGE"
          | "POSTPARTUM"
          | "UNSURE"
          | null;
        specialConsiderations: (
          | "KNOWN_INGREDIENT_REACTION"
          | "DIAGNOSED_SCALP_CONDITION"
          | "PREGNANT_OR_BREASTFEEDING"
          | "UNDER_12"
          | "RECENT_SCALP_PROCEDURE"
          | "CHEMICAL_STRAIGHTENING_OR_PERM"
          | "EXTENSIONS_OR_PROTECTIVE_STYLE"
          | "FREQUENT_SWIMMING"
        )[];
        safetySignals: (
          | "SUDDEN_OR_SEVERE_HAIR_LOSS"
          | "PATCHY_HAIR_LOSS"
          | "OPEN_SORE_OR_BLEEDING"
          | "PUS_OR_INFECTION"
          | "INTENSE_PAIN_OR_BURNING"
          | "RAPIDLY_WORSENING"
          | "SERIOUS_PRODUCT_REACTION"
          | "DIAGNOSED_SCALP_CONDITION"
          | "RECENT_SCALP_PROCEDURE"
          | "OTHER_WARNING_SIGN"
        )[];
        requiresProfessionalReview: boolean;
        professionalReviewReason: string | null;
      }
    | null,
): HairAssessmentAgentDraft {
  const draft = createEmptyAgentDraft();
  if (!hairProfile) return draft;

  const evidence = "اطلاعات تأییدشده در ارزیابی قبلی";

  if (hairProfile.hairType) {
    draft.hairType = createConfirmedTrait(hairProfile.hairType, evidence);
  }
  if (hairProfile.scalpType) {
    draft.scalpType = createConfirmedTrait(hairProfile.scalpType, evidence);
  }
  if (hairProfile.primaryConcern) {
    draft.primaryConcern = createConfirmedTrait(
      hairProfile.primaryConcern,
      evidence,
    );
  }
  if (hairProfile.isColorTreated !== null) {
    draft.isColorTreated = createConfirmedTrait(
      hairProfile.isColorTreated,
      evidence,
    );
  }
  if (hairProfile.fragrancePreference) {
    draft.fragrancePreference = createConfirmedTrait(
      hairProfile.fragrancePreference,
      evidence,
    );
  }
  if (hairProfile.budgetMaximum) {
    draft.budgetMaximum = createConfirmedTrait(
      Number(hairProfile.budgetMaximum.toString()),
      evidence,
    );
  }

  if (hairProfile.assessmentVersion >= 2) {
    draft.secondaryConcerns = createConfirmedTrait(
      hairProfile.secondaryConcerns,
      evidence,
    );
    if (hairProfile.isBleached !== null) {
      draft.isBleached = createConfirmedTrait(
        hairProfile.isBleached,
        evidence,
      );
    }
    if (hairProfile.heatStylingFrequency) {
      draft.heatStylingFrequency = createConfirmedTrait(
        hairProfile.heatStylingFrequency,
        evidence,
      );
    }
    draft.scalpSymptoms = createConfirmedTrait(
      hairProfile.scalpSymptoms,
      evidence,
    );
    if (hairProfile.hairLossPattern) {
      draft.hairLossPattern = createConfirmedTrait(
        hairProfile.hairLossPattern,
        evidence,
      );
    }
    draft.specialConsiderations = createConfirmedTrait(
      hairProfile.specialConsiderations,
      evidence,
    );
    draft.medicalSafety = {
      signals: hairProfile.safetySignals.map((code) => ({
        code,
        confidence: 1,
        source: "EXPLICIT" as const,
        evidence:
          hairProfile.professionalReviewReason ||
          "هشدار تأییدشده در ارزیابی قبلی",
      })),
      clearedSignals: [],
      requiresProfessionalReview:
        hairProfile.requiresProfessionalReview,
      reason: hairProfile.professionalReviewReason || "",
    };
  }

  return draft;
}

function initialAssistantMessage(
  draft: HairAssessmentAgentDraft,
) {
  if (isAgentDraftReady(draft)) {
    return "سلام! خوش برگشتی 🌸 اطلاعات ارزیابی قبلی را پیدا کردم. جمع‌بندی را بررسی کن و اگر چیزی تغییر کرده، همان‌جا اصلاحش کن.";
  }

  return "سلام! خوشحالم که اینجایی 🌸 من دستیار روتینوب هستم. اول از همه حالت چطوره؟ هر وقت راحت بودی، خیلی خودمونی و به زبان خودت بگو موهات الان چطورن یا چه چیزی بیشتر دغدغه‌ته (یا اگر دوست داری، دکمه راهنمایی قدم‌به‌قدم را بزن).";
}

function buildSessionView(
  session: AgentSessionRecord,
): HairAssessmentAgentSessionView {
  const draft = parseStoredAgentDraft(session.draft);
  const completedTurns = session.turns.filter(
    (turn) =>
      turn.status === "COMPLETED" && Boolean(turn.assistantMessage),
  );
  const hasAssessmentTurns = completedTurns.some(
    (turn) => turn.model !== "small-talk",
  );
  const messages: HairAssessmentAgentMessageView[] = [
    {
      id: `${session.id}-intro`,
      role: "ASSISTANT",
      content: session.openingMessage,
    },
  ];

  for (const turn of completedTurns) {
    messages.push(
      {
        id: `${turn.id}-user`,
        role: "USER",
        content: turn.userMessage,
      },
      {
        id: `${turn.id}-assistant`,
        role: "ASSISTANT",
        content: turn.assistantMessage!,
      },
    );
  }

  const status =
    session.status === "COMPLETED"
      ? "COMPLETED"
      : isAgentDraftReady(draft)
        ? "READY"
        : "IN_PROGRESS";

  return {
    sessionId: session.id,
    status,
    draft,
    progress: getAgentProgress(draft),
    question:
      status === "IN_PROGRESS"
        ? getNextAgentQuestion(draft, hasAssessmentTurns)
        : null,
    safetyNotice: draft.medicalSafety.requiresProfessionalReview
      ? `توضیحت شامل موردی است که ارزیابی آنلاین برای آن کافی نیست${
          draft.medicalSafety.reason
            ? `: ${draft.medicalSafety.reason}`
            : ""
        }. روتینوب تشخیص پزشکی نمی‌دهد و تا بررسی متخصص، پیشنهاد محصول را متوقف می‌کند.`
      : draft.specialConsiderations.value?.some((item) =>
            [
              "KNOWN_INGREDIENT_REACTION",
              "PREGNANT_OR_BREASTFEEDING",
              "UNDER_12",
            ].includes(item),
          )
        ? "این شرایط به بررسی دقیق ترکیبات و محدودیت مصرف نیاز دارد. نزدیک‌ترین گزینه‌ها نمایش داده می‌شوند، اما این فهرست تأیید ایمنی ترکیبات نیست و پیش از خرید باید برچسب محصول با شرایط شما بررسی شود."
        : null,
    messages,
    assessmentId: session.assessment?.id ?? null,
  };
}

async function loadAgentSession(sessionId: string) {
  return prisma.hairAssessmentSession.findUnique({
    where: { id: sessionId },
    include: {
      turns: {
        orderBy: { createdAt: "asc" },
      },
      assessment: {
        select: { id: true },
      },
    },
  });
}

function assertSessionAccess(
  session: AgentSessionRecord,
  currentUser: CurrentUser | null,
  accessToken: string,
) {
  if (
    canAccessHairAssessmentAgentSession({
      sessionUserId: session.userId,
      currentUserId: currentUser?.id ?? null,
      accessToken,
      expectedAccessTokenHash: session.accessTokenHash,
    })
  ) {
    return;
  }

  throw new HairAssessmentAgentAccessError();
}

export async function startHairAssessmentAgent(input: {
  currentUser: CurrentUser | null;
  subject?: StartAgentSubject;
}) {
  const accessToken = randomBytes(32).toString("base64url");
  let careProfileId: string | null = null;
  let newProfileName: string | null = null;
  let relationshipLabel: string | null = null;
  let draft = createEmptyAgentDraft();

  if (input.currentUser && input.subject) {
    if (input.subject.careProfileId === "new") {
      newProfileName = input.subject.newProfileName;
      relationshipLabel = input.subject.relationshipLabel || null;
    } else {
      const careProfile = await prisma.careProfile.findFirst({
        where: {
          id: input.subject.careProfileId,
          userId: input.currentUser.id,
        },
        include: {
          hairProfile: true,
        },
      });

      if (!careProfile) throw new HairAssessmentAgentAccessError();
      careProfileId = careProfile.id;
      draft = draftFromHairProfile(careProfile.hairProfile);
    }
  }

  const session = await prisma.hairAssessmentSession.create({
    data: {
      status: isAgentDraftReady(draft) ? "READY" : "IN_PROGRESS",
      accessTokenHash: hashAgentAccessToken(accessToken),
      openingMessage: initialAssistantMessage(draft),
      draft: asJson(draft),
      promptVersion: HAIR_ASSESSMENT_AGENT_PROMPT_VERSION,
      schemaVersion: HAIR_ASSESSMENT_AGENT_SCHEMA_VERSION,
      userId: input.currentUser?.id,
      careProfileId,
      newProfileName,
      relationshipLabel,
    },
    include: {
      turns: true,
      assessment: {
        select: { id: true },
      },
    },
  });

  void warmHairAssessmentAiService();

  return {
    accessToken,
    session: buildSessionView(session),
  };
}

export async function resumeHairAssessmentAgent(input: {
  sessionId: string;
  accessToken: string;
  currentUser: CurrentUser | null;
}) {
  let session = await loadAgentSession(input.sessionId);
  if (!session) throw new HairAssessmentAgentAccessError();
  assertSessionAccess(session, input.currentUser, input.accessToken);

  if (
    session.schemaVersion !== HAIR_ASSESSMENT_AGENT_SCHEMA_VERSION ||
    session.promptVersion !== HAIR_ASSESSMENT_AGENT_PROMPT_VERSION
  ) {
    const normalizedDraft = parseStoredAgentDraft(session.draft);
    await prisma.hairAssessmentSession.update({
      where: { id: session.id },
      data: {
        draft: asJson(normalizedDraft),
        schemaVersion: HAIR_ASSESSMENT_AGENT_SCHEMA_VERSION,
        promptVersion: HAIR_ASSESSMENT_AGENT_PROMPT_VERSION,
      },
    });
    session = await loadAgentSession(session.id);
    if (!session) throw new HairAssessmentAgentAccessError();
  }

  return buildSessionView(session);
}

export async function sendHairAssessmentAgentMessage(input: {
  sessionId: string;
  accessToken: string;
  currentUser: CurrentUser | null;
  idempotencyKey: string;
  userMessage: string;
  intent?: "GUIDED_START";
  directAnswer?: DirectAgentAnswer;
}) {
  const session = await loadAgentSession(input.sessionId);
  if (!session) throw new HairAssessmentAgentAccessError();
  assertSessionAccess(session, input.currentUser, input.accessToken);

  if (session.status === "COMPLETED" || session.status === "ABANDONED") {
    throw new HairAssessmentAgentStateError(
      "این گفت‌وگو قبلاً به پایان رسیده است.",
    );
  }

  const existingTurn = session.turns.find(
    (turn) => turn.idempotencyKey === input.idempotencyKey,
  );
  if (existingTurn?.status === "COMPLETED") {
    const refreshed = await loadAgentSession(session.id);
    return buildSessionView(refreshed!);
  }
  if (existingTurn) {
    throw new HairAssessmentAgentStateError(
      existingTurn.status === "PENDING"
        ? "این پاسخ هنوز در حال پردازش است."
        : "پردازش این پاسخ ناموفق بود؛ دوباره ارسالش کن.",
    );
  }

  const currentDraft = parseStoredAgentDraft(session.draft);
  const completedTurns = session.turns.filter(
    (turn) =>
      turn.status === "COMPLETED" && Boolean(turn.assistantMessage),
  );
  const transcript: AgentTranscriptTurn[] = completedTurns.map((turn) => ({
    userMessage: turn.userMessage,
    assistantMessage: turn.assistantMessage!,
  }));
  const hasAssessmentTurns = completedTurns.some(
    (turn) => turn.model !== "small-talk",
  );
  const currentQuestion = getNextAgentQuestion(
    currentDraft,
    hasAssessmentTurns,
  );
  const canUseDirectAnswer =
    input.directAnswer &&
    currentQuestion?.field !== "OVERVIEW" &&
    currentQuestion?.field === input.directAnswer.field;
  const smallTalkReply =
    !canUseDirectAnswer && input.intent !== "GUIDED_START"
      ? tryBuildSmallTalkReply(
          input.userMessage,
          currentDraft,
          hasAssessmentTurns,
        )
      : null;
  const model =
    canUseDirectAnswer || input.intent === "GUIDED_START"
      ? "deterministic"
      : smallTalkReply
        ? "small-talk"
        : getHairAssessmentAgentBackend();
  const inputHash = createAgentInputHash({
    draft: currentDraft,
    transcript,
    userMessage: input.userMessage,
    model,
  });

  let createdTurn: AgentSessionRecord["turns"][number];
  try {
    createdTurn = await prisma.hairAssessmentTurn.create({
      data: {
        sessionId: session.id,
        idempotencyKey: input.idempotencyKey,
        userMessage: input.userMessage,
        inputHash,
        model,
      },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      const refreshed = await loadAgentSession(session.id);
      return buildSessionView(refreshed!);
    }
    throw error;
  }

  let updatedDraft = currentDraft;
  let responseModel = model;
  let providerResponseId: string | null = null;
  let aiAssistantReply: string | null = null;

  try {
    if (canUseDirectAnswer && input.directAnswer) {
      const directlyUpdated = applyDirectAgentAnswer(
        currentDraft,
        input.directAnswer.field,
        input.directAnswer.value,
        input.userMessage,
      );
      if (!directlyUpdated) {
        throw new HairAssessmentAgentStateError(
          "پاسخ انتخاب‌شده معتبر نیست.",
        );
      }
      updatedDraft = directlyUpdated;
    } else if (smallTalkReply) {
      aiAssistantReply = smallTalkReply;
    } else if (input.intent !== "GUIDED_START") {
      const nextHintQuestion = getNextAgentQuestion(currentDraft, true);
      const nextQuestionHint =
        nextHintQuestion && nextHintQuestion.field !== "OVERVIEW"
          ? `${AGENT_FIELD_LABELS[nextHintQuestion.field]}: ${nextHintQuestion.prompt}`
          : undefined;
      const extracted = await extractHairAssessmentFromConversation({
        draft: currentDraft,
        transcript,
        userMessage: input.userMessage,
        safetyIdentifierSeed: session.userId ?? session.id,
        nextQuestionHint,
      });
      updatedDraft = mergeAgentDrafts(currentDraft, extracted.draft);
      responseModel = extracted.model;
      providerResponseId = extracted.responseId;
      aiAssistantReply = extracted.assistantReply;
    }

    const ready = isAgentDraftReady(updatedDraft);
    const nextHasAssessmentTurns =
      hasAssessmentTurns || responseModel !== "small-talk";
    const fallbackMessage = buildAgentAssistantMessage(
      updatedDraft,
      currentDraft,
      nextHasAssessmentTurns,
    );

    let assistantMessage = fallbackMessage;
    if (smallTalkReply) {
      assistantMessage = smallTalkReply;
    } else if (ready) {
      assistantMessage = aiAssistantReply
        ? `${aiAssistantReply} ${fallbackMessage}`
        : fallbackMessage;
    } else if (
      aiAssistantReply &&
      !updatedDraft.medicalSafety.requiresProfessionalReview
    ) {
      assistantMessage = aiAssistantReply;
    } else if (
      aiAssistantReply &&
      updatedDraft.medicalSafety.requiresProfessionalReview
    ) {
      assistantMessage = `${aiAssistantReply} (برای اطمینان و ایمنی بیشتر، این مورد نیاز به بررسی تخصصی دارد و جمع‌بندی ایمنی برایت آماده می‌شود.)`;
    }

    const nextStatus = ready ? "READY" : "IN_PROGRESS";
    const nextSessionModel =
      responseModel === "deterministic" || responseModel === "small-talk"
        ? session.model
        : responseModel;

    await prisma.$transaction([
      prisma.hairAssessmentTurn.update({
        where: { idempotencyKey: input.idempotencyKey },
        data: {
          status: "COMPLETED",
          assistantMessage,
          extraction: asJson(updatedDraft),
          model: responseModel,
          providerResponseId,
        },
      }),
      prisma.hairAssessmentSession.update({
        where: { id: session.id },
        data: {
          status: nextStatus,
          draft: asJson(updatedDraft),
          model: nextSessionModel,
          lastInputHash: inputHash,
          schemaVersion: HAIR_ASSESSMENT_AGENT_SCHEMA_VERSION,
          promptVersion: HAIR_ASSESSMENT_AGENT_PROMPT_VERSION,
        },
      }),
    ]);

    return buildSessionView({
      ...session,
      status: nextStatus,
      draft: asStoredJson(updatedDraft),
      model: nextSessionModel,
      lastInputHash: inputHash,
      schemaVersion: HAIR_ASSESSMENT_AGENT_SCHEMA_VERSION,
      promptVersion: HAIR_ASSESSMENT_AGENT_PROMPT_VERSION,
      turns: [
        ...session.turns,
        {
          ...createdTurn,
          status: "COMPLETED",
          assistantMessage,
          extraction: asStoredJson(updatedDraft),
          model: responseModel,
          providerResponseId,
        },
      ],
    });
  } catch (error) {
    await prisma.hairAssessmentTurn.update({
      where: { idempotencyKey: input.idempotencyKey },
      data: {
        status: "FAILED",
        errorCode:
          error instanceof Error ? error.name.slice(0, 100) : "UNKNOWN_ERROR",
      },
    });
    throw error;
  }
}

export async function completeHairAssessmentAgent(input: {
  sessionId: string;
  accessToken: string;
  currentUser: CurrentUser | null;
  answers: AssessmentAnswers;
}) {
  const session = await loadAgentSession(input.sessionId);
  if (!session) throw new HairAssessmentAgentAccessError();
  assertSessionAccess(session, input.currentUser, input.accessToken);

  if (session.assessment) return session.assessment.id;

  let subject: AssessmentSubject | undefined;
  if (session.userId) {
    if (session.careProfileId) {
      subject = {
        userId: session.userId,
        careProfileId: session.careProfileId,
        newProfileName: "",
        relationshipLabel: "",
      };
    } else if (session.newProfileName?.trim()) {
      subject = {
        userId: session.userId,
        careProfileId: "new",
        newProfileName: session.newProfileName.trim(),
        relationshipLabel: session.relationshipLabel ?? "",
      };
    } else {
      throw new HairAssessmentAgentStateError(
        "پروفایل انتخاب‌شده دیگر وجود ندارد. ارزیابی را دوباره شروع کنید.",
      );
    }
  }
  const confirmedDraft = confirmAgentDraft(
    parseStoredAgentDraft(session.draft),
    input.answers,
  );
  if (!isAgentDraftReady(confirmedDraft)) {
    throw new HairAssessmentAgentStateError(
      "اطلاعات تکمیلی ارزیابی کامل نیست.",
    );
  }
  const confirmedAnswers = agentDraftToAnswers(confirmedDraft);
  if (!confirmedAnswers) {
    throw new HairAssessmentAgentStateError(
      "تبدیل جمع‌بندی تأییدشده انجام نشد.",
    );
  }
  const confirmedAt = new Date();

  try {
    return await prisma.$transaction(
      async (tx) => {
        const existingAssessment = await tx.hairAssessment.findUnique({
          where: { agentSessionId: session.id },
          select: { id: true },
        });
        if (existingAssessment) return existingAssessment.id;

        const assessment = await saveHairAssessmentWithClient(
          tx,
          confirmedAnswers,
          subject,
          {
            source: "CONVERSATIONAL_AI",
            confirmedAt,
            agentSessionId: session.id,
          },
        );

        await tx.hairAssessmentSession.update({
          where: { id: session.id },
          data: {
            status: "COMPLETED",
            completedAt: confirmedAt,
            draft: asJson(confirmedDraft),
            schemaVersion: HAIR_ASSESSMENT_AGENT_SCHEMA_VERSION,
            promptVersion: HAIR_ASSESSMENT_AGENT_PROMPT_VERSION,
          },
        });

        return assessment.id;
      },
      { maxWait: 10_000, timeout: 15_000 },
    );
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      const assessment = await prisma.hairAssessment.findUnique({
        where: { agentSessionId: session.id },
        select: { id: true },
      });
      if (assessment) return assessment.id;
    }
    throw error;
  }
}

export function getAgentFieldKeys() {
  return AGENT_FIELD_KEYS;
}
