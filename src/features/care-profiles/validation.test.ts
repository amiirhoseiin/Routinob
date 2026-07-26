import assert from "node:assert/strict";
import test from "node:test";
import {
  assessmentSubjectSchema,
  careProfileSchema,
  profileDetailsSchema,
} from "./validation";

test("accepts an existing care profile without a new person name", () => {
  const result = assessmentSubjectSchema.safeParse({
    careProfileId: "profile-1",
    newProfileName: "",
    relationshipLabel: "",
  });

  assert.equal(result.success, true);
});

test("requires a valid name when assessment is for a new person", () => {
  const result = assessmentSubjectSchema.safeParse({
    careProfileId: "new",
    newProfileName: "",
    relationshipLabel: "دوست",
  });

  assert.equal(result.success, false);
  assert.deepEqual(
    result.error?.flatten().fieldErrors.newProfileName,
    ["نام این فرد باید بین ۲ تا ۶۰ کاراکتر باشد."],
  );
});

test("normalizes care profile names and relationship labels", () => {
  const result = careProfileSchema.parse({
    name: "  نازنین  ",
    relationshipLabel: "  خواهر  ",
  });

  assert.deepEqual(result, {
    name: "نازنین",
    relationshipLabel: "خواهر",
  });
});

test("limits stored experience notes", () => {
  const result = profileDetailsSchema.safeParse({
    name: "نازنین",
    relationshipLabel: "",
    experienceNotes: "ا".repeat(2001),
  });

  assert.equal(result.success, false);
});
