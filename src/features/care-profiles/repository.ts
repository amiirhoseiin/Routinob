import { prisma } from "@/lib/prisma";

export function getCareProfilesForUser(userId: string) {
  return prisma.careProfile.findMany({
    where: { userId },
    orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }],
    include: {
      hairProfile: true,
      _count: {
        select: {
          assessments: true,
        },
      },
    },
  });
}

export function getCareProfileForUser(userId: string, profileId: string) {
  return prisma.careProfile.findFirst({
    where: {
      id: profileId,
      userId,
    },
    include: {
      hairProfile: true,
      assessments: {
        orderBy: { createdAt: "desc" },
        take: 3,
      },
      _count: {
        select: {
          assessments: true,
        },
      },
    },
  });
}
