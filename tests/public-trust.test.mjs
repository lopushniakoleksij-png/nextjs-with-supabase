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

test("visiting public pages does not initialise persistent vote identifiers", () => {
  const layout = readFileSync(new URL("../app/layout.tsx", import.meta.url), "utf8");
  const votes = readFileSync(new URL("../components/VoteButtons.tsx", import.meta.url), "utf8");
  const openDeal = readFileSync(new URL("../components/UseCodeButton.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(layout, /FingerprintInit/);
  assert.match(votes, /allowLocalId/);
  assert.match(votes, /checked=\{allowLocalId\}/);
  assert.match(votes, /window\.localStorage\.setItem\("fp"/);
  assert.doesNotMatch(openDeal, /localStorage/);
});
