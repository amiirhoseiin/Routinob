import { prisma } from "@/lib/prisma";
import { deriveHairProfile } from "./rule-engine";
import type { AssessmentAnswers } from "./types";

export async function saveHairAssessment(answers: AssessmentAnswers) {
  const profile = deriveHairProfile(answers);

  return prisma.hairAssessment.create({
    data: {
      ...answers,
      derivedNeeds: profile.needs,
      derivedRequirements: profile.requirements,
      derivedRestrictions: profile.restrictions,
    },
  });
}

export async function getHairAssessment(id: string) {
  return prisma.hairAssessment.findUnique({ where: { id } });
}
