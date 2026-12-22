import assert from "node:assert/strict";
import { after, test } from "node:test";
import { spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, readdirSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const root = mkdtempSync(join(tmpdir(), "offqira-backup-qa-"));
const script = resolve("scripts/backup/check_private_destination.sh");
after(() => rmSync(root, { recursive: true, force: true }));

function check(dir) {
  const args = dir === undefined ? [script] : [script, dir];
  return spawnSync("bash", args, {
    cwd: root,
    env: { ...process.env, OFFQIRA_CI_DISPOSABLE_ONLY: "yes" },
    encoding: "utf8",
  });
}

test("fails without a destination", () => {
  const result = check();
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /BLOCKED/);
});

test("accepts an owner-only private folder without reading or exporting data", () => {
  const dir = join(root, "private");
  mkdirSync(dir, { mode: 0o700 });
  const before = readdirSync(dir);
  const result = check(dir);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /PRIVATE_DESTINATION=PASS/);
  assert.match(result.stdout, /DATABASE_CONNECTION=NOT_ATTEMPTED/);
  assert.match(result.stdout, /LIVE_BACKUP=NOT_TAKEN/);
  assert.deepEqual(readdirSync(dir), before);
});

test("rejects a world-accessible destination", () => {
  const dir = join(root, "unrestricted");
  mkdirSync(dir);
  chmodSync(dir, 0o755);
  const result = check(dir);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /mode 0700/);
});

test("rejects symlink directories", () => {
  const actual = join(root, "actual");
  const link = join(root, "link");
  mkdirSync(actual, { mode: 0o700 });
  symlinkSync(actual, link);
  const result = check(link);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /symlink/);
});

test("rejects Downloads and repositories", () => {
  const downloads = join(root, "Downloads");
  const nested = join(downloads, "private");
  mkdirSync(downloads, { mode: 0o700 });
  mkdirSync(nested, { mode: 0o700 });
  assert.notEqual(check(nested).status, 0);
  const repo = join(root, "source");
  mkdirSync(repo, { mode: 0o700 });
  mkdirSync(join(repo, ".git"), { mode: 0o700 });
  assert.notEqual(check(repo).status, 0);
});
