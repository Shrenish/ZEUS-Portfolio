import test from "node:test";
import assert from "node:assert/strict";
import {
  isValidEmail,
  stripControlChars,
  validateContactPayload,
} from "./contactValidation.ts";

test("stripControlChars removes CR/LF and null bytes", () => {
  assert.equal(stripControlChars("Alice\r\nBcc:evil@x.com\0"), "Alice  Bcc:evil@x.com");
});

test("isValidEmail accepts valid addresses and rejects malformed/oversized ones", () => {
  assert.equal(isValidEmail("shrenishfuture@gmail.com"), true);
  assert.equal(isValidEmail("not-an-email"), false);
  assert.equal(isValidEmail("a@b"), false);
  assert.equal(isValidEmail(`${"a".repeat(250)}@example.com`), false);
});

test("validateContactPayload accepts valid payloads", () => {
  const result = validateContactPayload({
    name: "Shrenish",
    email: "test@example.com",
    message: "Hello, this is a valid portfolio inquiry message.",
  });
  assert.equal(result.valid, true);
  assert.equal(result.data?.name, "Shrenish");
});

test("validateContactPayload rejects null, arrays, and empty objects", () => {
  assert.equal(validateContactPayload(null).valid, false);
  assert.equal(validateContactPayload([]).valid, false);
  const empty = validateContactPayload({});
  assert.equal(empty.valid, false);
  assert.ok(empty.fields?.name);
  assert.ok(empty.fields?.email);
  assert.ok(empty.fields?.message);
});

test("validateContactPayload enforces length boundaries", () => {
  assert.equal(
    validateContactPayload({
      name: "A",
      email: "a@b.co",
      message: "short",
    }).valid,
    false
  );
  assert.equal(
    validateContactPayload({
      name: "Valid Name",
      email: "a@b.co",
      message: "x".repeat(2001),
    }).valid,
    false
  );
});
