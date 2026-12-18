import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  mergeLegacyAnswersWithAdaptiveProfile,
  type AdaptiveHairProfileSnapshot,
} from "./assessment-versioning";
import { deriveHairProfile } from "./rule-engine";
import type { AssessmentAnswers } from "./types";

export type AssessmentSubject = {
  userId: string;
  careProfileId: string;
  newProfileName: string;
  relationshipLabel: string;
};

export type AssessmentPersistenceOptions = {
  source?: "QUESTIONNAIRE" | "CONVERSATIONAL_AI";
  confirmedAt?: Date;
  agentSessionId?: string;
};

export async function saveHairAssessment(
  answers: AssessmentAnswers,
  subject?: AssessmentSubject,
  options: AssessmentPersistenceOptions = {},
) {
  return prisma.$transaction(
    (tx) => saveHairAssessmentWithClient(tx, answers, subject, options),
    { maxWait: 10_000, timeout: 15_000 },
  );
}

export async function saveHairAssessmentWithClient(
  client: Prisma.TransactionClient,
  answers: AssessmentAnswers,
  subject?: AssessmentSubject,
  options: AssessmentPersistenceOptions = {},
) {
  let effectiveAnswers = answers;
  let careProfileId: string | null = null;
  let existingHairProfile: AdaptiveHairProfileSnapshot | null = null;

  if (subject) {
    if (subject.careProfileId === "new") {
      const careProfile = await client.careProfile.create({
        data: {
          userId: subject.userId,
          name: subject.newProfileName,
          type: "OTHER",
          relationshipLabel: subject.relationshipLabel || null,
        },
      });
      careProfileId = careProfile.id;
    } else {
      const careProfile = await client.careProfile.findFirst({
        where: {
          id: subject.careProfileId,
          userId: subject.userId,
        },
        include: { hairProfile: true },
      });

      if (!careProfile) {
        throw new Error("Care profile does not belong to the current user.");
      }

      careProfileId = careProfile.id;
      existingHairProfile = careProfile.hairProfile;
    }
  }

  effectiveAnswers = mergeLegacyAnswersWithAdaptiveProfile(
    answers,
    existingHairProfile,
  );

  const derivedProfile = deriveHairProfile(effectiveAnswers);
  const storedAnswers = {
    hairType: effectiveAnswers.hairType,
    scalpType: effectiveAnswers.scalpType,
    primaryConcern: effectiveAnswers.primaryConcern,
    isColorTreated: effectiveAnswers.isColorTreated,
    fragrancePreference: effectiveAnswers.fragrancePreference,
    budgetMaximum: effectiveAnswers.budgetMaximum,
    assessmentVersion: effectiveAnswers.assessmentVersion ?? 1,
    secondaryConcerns: effectiveAnswers.secondaryConcerns ?? [],
    isBleached: effectiveAnswers.isBleached ?? null,
    heatStylingFrequency:
      effectiveAnswers.heatStylingFrequency ?? null,
    scalpSymptoms: effectiveAnswers.scalpSymptoms ?? [],
    hairLossPattern: effectiveAnswers.hairLossPattern ?? null,
    specialConsiderations:
      effectiveAnswers.specialConsiderations ?? [],
    safetySignals: effectiveAnswers.safetySignals ?? [],
    requiresProfessionalReview:
      effectiveAnswers.requiresProfessionalReview ?? false,
    professionalReviewReason:
      effectiveAnswers.professionalReviewReason ?? null,
    requiresIngredientReview:
      effectiveAnswers.requiresIngredientReview ?? false,
  };

  const assessment = await client.hairAssessment.create({
    data: {
      ...storedAnswers,
      careProfileId,
      derivedNeeds: derivedProfile.needs,
      derivedRequirements: derivedProfile.requirements,
      derivedRestrictions: derivedProfile.restrictions,
      source: options.source ?? "QUESTIONNAIRE",
      confirmedAt: options.confirmedAt,
      agentSessionId: options.agentSessionId,
    },
  });

  if (careProfileId) {
    await client.hairProfile.upsert({
      where: { careProfileId },
      create: {
        careProfileId,
        ...storedAnswers,
        derivedNeeds: derivedProfile.needs,
        derivedRequirements: derivedProfile.requirements,
        derivedRestrictions: derivedProfile.restrictions,
        lastAssessedAt: assessment.createdAt,
      },
      update: {
        ...storedAnswers,
        derivedNeeds: derivedProfile.needs,
        derivedRequirements: derivedProfile.requirements,
        derivedRestrictions: derivedProfile.restrictions,
        lastAssessedAt: assessment.createdAt,
      },
    });
  }

  return assessment;
}

export async function getHairAssessment(id: string) {
  return prisma.hairAssessment.findUnique({
    where: { id },
    include: {
      careProfile: {
        select: {
          id: true,
          name: true,
          userId: true,
        },
      },
    },
  });
}
