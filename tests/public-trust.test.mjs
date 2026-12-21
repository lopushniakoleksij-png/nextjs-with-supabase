import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";

const landing = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
const store = readFileSync(new URL("../app/store/[slug]/page.tsx", import.meta.url), "utf8");

test("public homepage excludes deactivated parent stores", () => {
  assert.match(landing, /stores!inner\(name, slug\)/);
  assert.match(landing, /\.eq\("stores\.is_active", true\)/);
});

test("empty marketplace does not claim live offers", () => {
  assert.match(landing, /View offer availability/);
  assert.doesNotMatch(landing, /Explore live offers/);
});

test("community feedback cannot be represented as verified redemptions", () => {
  assert.match(store, /Community-reported outcomes/);
  assert.doesNotMatch(store, />\s*Verified Code\s*</);
});
