import assert from "node:assert/strict";
import test from "node:test";
import {
  canAccessHairAssessmentAgentSession,
  hashAgentAccessToken,
} from "./agent-access";

const accessToken = "anonymous-secret-token";
const expectedAccessTokenHash = hashAgentAccessToken(accessToken);

test("an account-owned session requires the same authenticated user", () => {
  assert.equal(
    canAccessHairAssessmentAgentSession({
      sessionUserId: "user-a",
      currentUserId: "user-a",
      accessToken: "",
      expectedAccessTokenHash,
    }),
    true,
  );
  assert.equal(
    canAccessHairAssessmentAgentSession({
      sessionUserId: "user-a",
      currentUserId: "user-b",
      accessToken,
      expectedAccessTokenHash,
    }),
    false,
  );
  assert.equal(
    canAccessHairAssessmentAgentSession({
      sessionUserId: "user-a",
      currentUserId: null,
      accessToken,
      expectedAccessTokenHash,
    }),
    false,
  );
});

test("an anonymous session accepts only its bearer token", () => {
  assert.equal(
    canAccessHairAssessmentAgentSession({
      sessionUserId: null,
      currentUserId: null,
      accessToken,
      expectedAccessTokenHash,
    }),
    true,
  );
  assert.equal(
    canAccessHairAssessmentAgentSession({
      sessionUserId: null,
      currentUserId: "signed-in-later",
      accessToken: "wrong-token",
      expectedAccessTokenHash,
    }),
    false,
  );
});
