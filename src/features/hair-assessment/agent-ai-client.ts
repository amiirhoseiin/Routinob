import "server-only";

import { createHash } from "node:crypto";
import { z } from "zod";
import {
  HAIR_ASSESSMENT_AGENT_PROMPT_VERSION,
  HAIR_ASSESSMENT_AGENT_SCHEMA_VERSION,
  hairAssessmentAgentExtractionSchema,
  normalizeAgentDraft,
  type HairAssessmentAgentDraft,
} from "./agent-schema";

const DEFAULT_AI_SERVICE_URL = "http://127.0.0.1:8011";
const AI_SERVICE_TIMEOUT_MS = 26_000;
const AI_SERVICE_WARMUP_TIMEOUT_MS = 3_000;
const AI_SERVICE_BACKEND = "python-ai-service";

const aiServiceResponseSchema = z
  .object({
    schemaVersion: z.literal(HAIR_ASSESSMENT_AGENT_SCHEMA_VERSION),
    promptVersion: z.literal(HAIR_ASSESSMENT_AGENT_PROMPT_VERSION),
    draft: hairAssessmentAgentExtractionSchema,
    model: z.string().trim().min(1).max(200),
    responseId: z.string().trim().min(1).max(200),
    assistantReply: z.string().trim().max(1_500).nullable().optional(),
  })
  .strict();

export type AgentTranscriptTurn = {
  userMessage: string;
  assistantMessage: string;
};

export class HairAssessmentAiConfigurationError extends Error {
  constructor(message = "The Python AI service is not configured.") {
    super(message);
    this.name = "HairAssessmentAiConfigurationError";
  }
}

export class HairAssessmentAiServiceUnavailableError extends Error {
  constructor(message = "The Python AI service is unavailable.") {
    super(message);
    this.name = "HairAssessmentAiServiceUnavailableError";
  }
}

export class HairAssessmentAiQuotaError extends Error {
  constructor(message = "The configured AI provider has no available quota.") {
    super(message);
    this.name = "HairAssessmentAiQuotaError";
  }
}

export class HairAssessmentAiResponseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "HairAssessmentAiResponseError";
  }
}

export function getHairAssessmentAgentBackend() {
  return AI_SERVICE_BACKEND;
}

export function createAgentInputHash(input: {
  draft: HairAssessmentAgentDraft;
  transcript: AgentTranscriptTurn[];
  userMessage: string;
  model: string;
}) {
  return createHash("sha256")
    .update(
      JSON.stringify({
        promptVersion: HAIR_ASSESSMENT_AGENT_PROMPT_VERSION,
        schemaVersion: HAIR_ASSESSMENT_AGENT_SCHEMA_VERSION,
        ...input,
      }),
    )
    .digest("hex");
}

function getAiServiceConfiguration() {
  const token = process.env.HAIR_AI_SERVICE_TOKEN?.trim();
  if (!token) {
    throw new HairAssessmentAiConfigurationError(
      "HAIR_AI_SERVICE_TOKEN is not configured.",
    );
  }

  const rawUrl =
    process.env.HAIR_AI_SERVICE_URL?.trim() || DEFAULT_AI_SERVICE_URL;

  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    throw new HairAssessmentAiConfigurationError(
      "HAIR_AI_SERVICE_URL is invalid.",
    );
  }

  if (!["http:", "https:"].includes(url.protocol)) {
    throw new HairAssessmentAiConfigurationError(
      "HAIR_AI_SERVICE_URL must use HTTP or HTTPS.",
    );
  }

  return {
    token,
    baseUrl: url.toString().replace(/\/$/, ""),
    endpoint: `${url.toString().replace(/\/$/, "")}/v1/hair-assessment/extract`,
  };
}

export async function warmHairAssessmentAiService() {
  if (!process.env.HAIR_AI_SERVICE_TOKEN?.trim()) return;

  let baseUrl: string;
  try {
    baseUrl = getAiServiceConfiguration().baseUrl;
  } catch {
    return;
  }

  const abortController = new AbortController();
  const timeout = setTimeout(
    () => abortController.abort(),
    AI_SERVICE_WARMUP_TIMEOUT_MS,
  );

  try {
    await fetch(`${baseUrl}/health`, {
      method: "GET",
      cache: "no-store",
      signal: abortController.signal,
    });
  } catch {
    // Best-effort warmup; ignore failures silently.
  } finally {
    clearTimeout(timeout);
  }
}

function getServiceErrorCode(payload: unknown) {
  const parsed = z
    .object({
      detail: z.object({ code: z.string() }),
    })
    .safeParse(payload);

  return parsed.success ? parsed.data.detail.code : null;
}

export async function extractHairAssessmentFromConversation(input: {
  draft: HairAssessmentAgentDraft;
  transcript: AgentTranscriptTurn[];
  userMessage: string;
  safetyIdentifierSeed: string;
  nextQuestionHint?: string;
}) {
  const configuration = getAiServiceConfiguration();
  const abortController = new AbortController();
  const timeout = setTimeout(
    () => abortController.abort(),
    AI_SERVICE_TIMEOUT_MS,
  );

  let response: Response;
  try {
    response = await fetch(configuration.endpoint, {
      method: "POST",
      headers: {
        authorization: `Bearer ${configuration.token}`,
        "content-type": "application/json",
      },
      cache: "no-store",
      signal: abortController.signal,
      body: JSON.stringify({
        schemaVersion: HAIR_ASSESSMENT_AGENT_SCHEMA_VERSION,
        promptVersion: HAIR_ASSESSMENT_AGENT_PROMPT_VERSION,
        draft: input.draft,
        transcript: input.transcript.slice(-12),
        userMessage: input.userMessage,
        safetyIdentifierSeed: input.safetyIdentifierSeed,
        nextQuestionHint: input.nextQuestionHint ?? null,
      }),
    });
  } catch (error) {
    throw new HairAssessmentAiServiceUnavailableError(
      error instanceof Error && error.name === "AbortError"
        ? "The Python AI service timed out."
        : "The Python AI service could not be reached.",
    );
  } finally {
    clearTimeout(timeout);
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new HairAssessmentAiResponseError(
      "The Python AI service returned non-JSON data.",
    );
  }

  if (!response.ok) {
    const errorCode = getServiceErrorCode(payload);
    if (errorCode === "AI_PROVIDER_QUOTA_EXCEEDED") {
      throw new HairAssessmentAiQuotaError();
    }
    if (
      errorCode === "SERVICE_NOT_CONFIGURED" ||
      errorCode === "AI_PROVIDER_NOT_CONFIGURED" ||
      errorCode === "INVALID_SERVICE_TOKEN"
    ) {
      throw new HairAssessmentAiConfigurationError(
        "The Python AI service or its selected provider is not configured.",
      );
    }

    if (errorCode === "INVALID_AI_RESPONSE") {
      throw new HairAssessmentAiResponseError(
        "The provider response did not match the assessment schema.",
      );
    }

    if (response.status === 422) {
      throw new HairAssessmentAiResponseError(
        "The Python AI service rejected the assessment contract.",
      );
    }

    throw new HairAssessmentAiServiceUnavailableError(
      `The Python AI service failed with status ${response.status}.`,
    );
  }

  const parsed = aiServiceResponseSchema.safeParse(payload);
  if (!parsed.success) {
    throw new HairAssessmentAiResponseError(
      "The Python AI service response did not match the assessment contract.",
    );
  }

  return {
    draft: normalizeAgentDraft(parsed.data.draft),
    model: parsed.data.model,
    responseId: parsed.data.responseId,
    assistantReply: parsed.data.assistantReply?.trim() || null,
  };
}
