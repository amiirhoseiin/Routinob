import { prisma } from "@/lib/prisma";
import { deriveHairProfile } from "./rule-engine";
import type { AssessmentAnswers } from "./types";

export type AssessmentSubject = {
  userId: string;
  careProfileId: string;
  newProfileName: string;
  relationshipLabel: string;
};

export async function saveHairAssessment(
  answers: AssessmentAnswers,
  subject?: AssessmentSubject,
) {
  const derivedProfile = deriveHairProfile(answers);

  if (!subject) {
    return prisma.hairAssessment.create({
      data: {
        ...answers,
        derivedNeeds: derivedProfile.needs,
        derivedRequirements: derivedProfile.requirements,
        derivedRestrictions: derivedProfile.restrictions,
      },
    });
  }

  return prisma.$transaction(async (tx) => {
    const careProfile =
      subject.careProfileId === "new"
        ? await tx.careProfile.create({
            data: {
              userId: subject.userId,
              name: subject.newProfileName,
              type: "OTHER",
              relationshipLabel: subject.relationshipLabel || null,
            },
          })
        : await tx.careProfile.findFirst({
            where: {
              id: subject.careProfileId,
              userId: subject.userId,
            },
          });

    if (!careProfile) {
      throw new Error("Care profile does not belong to the current user.");
    }

    const assessment = await tx.hairAssessment.create({
      data: {
        ...answers,
        careProfileId: careProfile.id,
        derivedNeeds: derivedProfile.needs,
        derivedRequirements: derivedProfile.requirements,
        derivedRestrictions: derivedProfile.restrictions,
      },
    });

    await tx.hairProfile.upsert({
      where: { careProfileId: careProfile.id },
      create: {
        careProfileId: careProfile.id,
        ...answers,
        derivedNeeds: derivedProfile.needs,
        derivedRequirements: derivedProfile.requirements,
        derivedRestrictions: derivedProfile.restrictions,
        lastAssessedAt: assessment.createdAt,
      },
      update: {
        ...answers,
        derivedNeeds: derivedProfile.needs,
        derivedRequirements: derivedProfile.requirements,
        derivedRestrictions: derivedProfile.restrictions,
        lastAssessedAt: assessment.createdAt,
      },
    });

    return assessment;
  });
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
