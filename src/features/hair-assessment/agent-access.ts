import { createHash, timingSafeEqual } from "node:crypto";

export function hashAgentAccessToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function accessTokenMatches(token: string, expectedHash: string) {
  const actual = Buffer.from(hashAgentAccessToken(token), "hex");
  const expected = Buffer.from(expectedHash, "hex");
  return (
    actual.length === expected.length && timingSafeEqual(actual, expected)
  );
}

export function canAccessHairAssessmentAgentSession(input: {
  sessionUserId: string | null;
  currentUserId: string | null;
  accessToken: string;
  expectedAccessTokenHash: string;
}) {
  if (input.sessionUserId) {
    return input.sessionUserId === input.currentUserId;
  }

  return (
    Boolean(input.accessToken) &&
    accessTokenMatches(
      input.accessToken,
      input.expectedAccessTokenHash,
    )
  );
}
