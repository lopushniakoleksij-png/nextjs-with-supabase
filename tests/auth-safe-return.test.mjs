import assert from "node:assert/strict";
import test from "node:test";
import { safeInternalReturnPath } from "../lib/auth/safe-return-url.ts";

test("allows root and local destination with query/fragment", () => {
  assert.equal(safeInternalReturnPath("/"), "/");
  assert.equal(safeInternalReturnPath("/dashboard?tab=offers#top"), "/dashboard?tab=offers#top");
  assert.equal(safeInternalReturnPath("/auth/reset-password"), "/auth/reset-password");
});

test("rejects external or ambiguous URL destinations", () => {
  const unsafe = [
    "https://attacker.example/path",
    "http://attacker.example",
    "//attacker.example",
    "///attacker.example",
    "/\\attacker.example",
    "/%5cattacker.example",
    "/%2fattacker.example",
    "javascript:alert(1)",
    "data:text/html,test",
    "dashboard",
    "",
    " /\\attacker.example ",
    "/dashboard\n//attacker.example",
  ];
  for (const value of unsafe) {
    assert.equal(safeInternalReturnPath(value), "/", "Input should be rejected: " + value);
  }
});

test("uses safe fallback when no destination is supplied", () => {
  assert.equal(safeInternalReturnPath(undefined), "/");
  assert.equal(safeInternalReturnPath(null), "/");
});
