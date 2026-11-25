import { test } from "node:test";
import assert from "node:assert/strict";
import { formatEmailLog } from "./email.ts";

const mail = {
  to: "recepție@example.ro",
  subject: "Programare nouă #42",
  text: "Nume: Ana Pop\nTelefon: 0744 123 456",
  headers: { "X-Request-Id": "42" },
};

test("dev log has the full message", () => {
  const out = formatEmailLog(mail, false);
  assert.match(out, /Programare nouă #42/);
  assert.match(out, /Ana Pop/);
});

test("production log has no body", () => {
  const out = formatEmailLog(mail, true);
  assert.match(out, /recepție@example\.ro/);
  assert.match(out, /Programare nouă #42/);
  assert.match(out, /42/);
  assert.doesNotMatch(out, /Ana Pop/);
  assert.doesNotMatch(out, /0744/);
});
