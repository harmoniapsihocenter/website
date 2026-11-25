import { test } from "node:test";
import assert from "node:assert/strict";
import { errorSummary, formatEmailLog } from "./email.ts";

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
  assert.match(out, /Programare nouă #42/);
  assert.match(out, /42/);
  assert.doesNotMatch(out, /Ana Pop/);
  assert.doesNotMatch(out, /0744/);
});

test("production log has no recipient", () => {
  const out = formatEmailLog({ ...mail, to: "pacient@example.ro" }, true);
  assert.doesNotMatch(out, /pacient/);
  assert.doesNotMatch(out, /example\.ro/);
});

test("errorSummary keeps no row data", () => {
  const err = Object.assign(new Error('null value in column "x" violates not-null constraint. Failing row contains (Ana Pop, 0744123456)'), { code: "23502" });
  const out = errorSummary(err);
  assert.match(out, /23502/);
  assert.doesNotMatch(out, /Ana Pop|0744/);
});
