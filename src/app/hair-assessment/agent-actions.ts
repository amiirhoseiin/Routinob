"use server";

import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getCurrentUser } from "@/features/auth/session";
import {
  HairAssessmentAgentAccessError,
  HairAssessmentAgentStateError,
  completeHairAssessmentAgent,
  resumeHairAssessmentAgent,
  sendHairAssessmentAgentMessage,
  startHairAssessmentAgent,
  type HairAssessmentAgentSessionView,
} from "@/features/hair-assessment/agent-service";
import {
  AGENT_FIELD_KEYS,
} from "@/features/hair-assessment/agent-schema";
import {
  HairAssessmentAiConfigurationError,
  HairAssessmentAiQuotaError,
  HairAssessmentAiResponseError,
  HairAssessmentAiServiceUnavailableError,
} from "@/features/hair-assessment/agent-ai-client";
import { assessmentSubjectSchema } from "@/features/care-profiles/validation";
import {
  parseConversationalAssessmentForm,
  type ConversationalAssessmentFieldErrors,
} from "@/features/hair-assessment/validation";

type AgentActionSuccess<T> = {
  ok: true;
  data: T;
};

type AgentActionFailure = {
  ok: false;
  message: string;
};

export type AgentActionResult<T> =
  | AgentActionSuccess<T>
  | AgentActionFailure;

const sessionCredentialsSchema = z.object({
  sessionId: z.string().trim().min(1),
  accessToken: z.string().trim().max(200).default(""),
});

const startAgentSchema = z.object({
  careProfileId: z.string().trim().max(100).default(""),
  newProfileName: z.string().trim().max(60).default(""),
  relationshipLabel: z.string().trim().max(40).default(""),
});

const sendMessageSchema = sessionCredentialsSchema.extend({
  idempotencyKey: z.uuid(),
  userMessage: z
    .string()
    .trim()
    .min(1, "لطفاً پاسخ یا توضیحت را بنویس.")
    .max(2000, "هر پیام می‌تواند حداکثر ۲۰۰۰ کاراکتر باشد."),
  intent: z.enum(["GUIDED_START"]).optional(),
  directAnswer: z
    .object({
      field: z.enum(AGENT_FIELD_KEYS),
      value: z.string().trim().min(1).max(100),
    })
    .optional(),
});

function agentErrorMessage(error: unknown) {
  if (error instanceof HairAssessmentAiConfigurationError) {
    return "سرویس Python دستیار یا کلید ارائه‌دهنده AI در محیط سرور پیکربندی نشده است. فعلاً می‌توانید از پاسخ‌های هدایت‌شده استفاده کنید.";
  }
  if (error instanceof HairAssessmentAiQuotaError) {
    return "سهمیه یا اعتبار سرویس AI تمام شده است. پاسخ‌های هدایت‌شده همچنان فعال‌اند؛ مدیر سایت باید تنظیمات ارائه‌دهنده را بررسی کند.";
  }
  if (error instanceof HairAssessmentAiServiceUnavailableError) {
    return "سرویس Python دستیار در دسترس نیست یا پاسخ آن بیش از حد طول کشید. چند لحظه دیگر دوباره تلاش کنید.";
  }
  if (error instanceof HairAssessmentAgentAccessError) {
    return "این گفت‌وگو در دسترس نیست یا نشست آن منقضی شده است.";
  }
  if (error instanceof HairAssessmentAgentStateError) {
    return error.message;
  }
  if (error instanceof HairAssessmentAiResponseError) {
    return "پاسخ AI قابل اعتبارسنجی نبود. لطفاً دوباره تلاش کنید.";
  }
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  ) {
    return "این اطلاعات قبلاً ثبت شده است. صفحه را تازه‌سازی و دوباره تلاش کنید.";
  }

  return "ارتباط با دستیار انجام نشد. چند لحظه دیگر دوباره تلاش کنید.";
}

export async function startHairAssessmentAgentAction(
  input: z.input<typeof startAgentSchema>,
): Promise<
  AgentActionResult<{
    accessToken: string;
    session: HairAssessmentAgentSessionView;
  }>
> {
  const parsedInput = startAgentSchema.safeParse(input);
  if (!parsedInput.success) {
    return { ok: false, message: "اطلاعات شروع ارزیابی معتبر نیست." };
  }

  const currentUser = await getCurrentUser();
  let subject:
    | {
        careProfileId: string;
        newProfileName: string;
        relationshipLabel: string;
      }
    | undefined;

  if (currentUser) {
    const parsedSubject = assessmentSubjectSchema.safeParse(parsedInput.data);
    if (!parsedSubject.success) {
      return {
        ok: false,
        message:
          parsedSubject.error.issues[0]?.message ??
          "مشخص کنید این ارزیابی برای چه کسی است.",
      };
    }
    subject = parsedSubject.data;
  }

  try {
    const result = await startHairAssessmentAgent({
      currentUser,
      subject,
    });
    return { ok: true, data: result };
  } catch (error) {
    console.error("Failed to start hair assessment agent.", error);
    return { ok: false, message: agentErrorMessage(error) };
  }
}

export async function resumeHairAssessmentAgentAction(
  input: z.input<typeof sessionCredentialsSchema>,
): Promise<AgentActionResult<HairAssessmentAgentSessionView>> {
  const parsed = sessionCredentialsSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "اطلاعات نشست معتبر نیست." };
  }

  try {
    const session = await resumeHairAssessmentAgent({
      ...parsed.data,
      currentUser: await getCurrentUser(),
    });
    return { ok: true, data: session };
  } catch (error) {
    return { ok: false, message: agentErrorMessage(error) };
  }
}

export async function sendHairAssessmentAgentMessageAction(
  input: z.input<typeof sendMessageSchema>,
): Promise<AgentActionResult<HairAssessmentAgentSessionView>> {
  const parsed = sendMessageSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message:
        parsed.error.issues[0]?.message ?? "پاسخ ارسال‌شده معتبر نیست.",
    };
  }

  try {
    const session = await sendHairAssessmentAgentMessage({
      ...parsed.data,
      currentUser: await getCurrentUser(),
    });
    return { ok: true, data: session };
  } catch (error) {
    console.error("Hair assessment agent turn failed.", error);
    return { ok: false, message: agentErrorMessage(error) };
  }
}

export type AgentCompletionActionState = {
  message: string;
  errors?: ConversationalAssessmentFieldErrors;
};

export async function confirmHairAssessmentAgentAction(
  _previousState: AgentCompletionActionState,
  formData: FormData,
): Promise<AgentCompletionActionState> {
  const parsedAnswers = parseConversationalAssessmentForm(formData);
  if (!parsedAnswers.success) {
    return {
      message: "جمع‌بندی را بررسی و خطاهای مشخص‌شده را برطرف کنید.",
      errors: parsedAnswers.error.flatten().fieldErrors,
    };
  }

  const parsedSession = sessionCredentialsSchema.safeParse({
    sessionId: formData.get("sessionId"),
    accessToken: formData.get("accessToken"),
  });
  if (!parsedSession.success) {
    return {
      message: "نشست ارزیابی معتبر نیست. گفت‌وگو را دوباره شروع کنید.",
    };
  }

  let assessmentId: string;
  try {
    assessmentId = await completeHairAssessmentAgent({
      ...parsedSession.data,
      currentUser: await getCurrentUser(),
      answers: parsedAnswers.data,
    });
  } catch (error) {
    console.error("Failed to confirm hair assessment agent result.", error);
    return { message: agentErrorMessage(error) };
  }

  redirect(`/hair-recommendations/${assessmentId}`);
}
