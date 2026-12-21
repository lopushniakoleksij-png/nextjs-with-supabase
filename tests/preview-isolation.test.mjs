import assert from "node:assert/strict";
import test from "node:test";

let sequence = 0;
async function importWithEnvironment(values) {
  const keys = ["VERCEL_ENV", "NODE_ENV", "NEXT_PUBLIC_SUPABASE_URL"];
  const before = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
  for (const key of keys) {
    if (values[key] === undefined) delete process.env[key];
    else process.env[key] = values[key];
  }
  try {
    return await import("../next.config.mjs?audit=" + (++sequence));
  } finally {
    for (const key of keys) {
      if (before[key] === undefined) delete process.env[key];
      else process.env[key] = before[key];
    }
  }
}

const production = "https://hwyjxkckawewklyrzbpe.supabase.co";
const isolated = "http://127.0.0.1:54321";

test("preview build refuses production Supabase", async () => {
  await assert.rejects(importWithEnvironment({ VERCEL_ENV: "preview", NODE_ENV: "production", NEXT_PUBLIC_SUPABASE_URL: production }), /refusing non-production build/);
});

test("local development refuses production Supabase", async () => {
  await assert.rejects(importWithEnvironment({ NODE_ENV: "development", NEXT_PUBLIC_SUPABASE_URL: production }), /refusing non-production build/);
});

test("preview build accepts isolated Supabase", async () => {
  await assert.doesNotReject(importWithEnvironment({ VERCEL_ENV: "preview", NODE_ENV: "production", NEXT_PUBLIC_SUPABASE_URL: isolated }));
});

test("preview build fails closed without isolated URL", async () => {
  await assert.rejects(importWithEnvironment({ VERCEL_ENV: "preview", NODE_ENV: "production" }), /requires an isolated Supabase URL/);
});

test("production build may use production Supabase", async () => {
  await assert.doesNotReject(importWithEnvironment({ VERCEL_ENV: "production", NODE_ENV: "production", NEXT_PUBLIC_SUPABASE_URL: production }));
});
