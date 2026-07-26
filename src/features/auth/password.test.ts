import assert from "node:assert/strict";
import test from "node:test";
import { hashPassword, verifyPassword } from "./password";

test("hashes passwords with a unique salt and verifies the original value", async () => {
  const firstHash = await hashPassword("a-secure-password");
  const secondHash = await hashPassword("a-secure-password");

  assert.notEqual(firstHash, secondHash);
  assert.equal(await verifyPassword("a-secure-password", firstHash), true);
  assert.equal(await verifyPassword("wrong-password", firstHash), false);
});

test("rejects malformed stored password hashes", async () => {
  assert.equal(await verifyPassword("anything", "not-a-valid-hash"), false);
});
