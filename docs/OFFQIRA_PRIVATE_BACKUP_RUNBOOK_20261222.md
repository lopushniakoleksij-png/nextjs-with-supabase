# Offqira — private production backup and recovery runbook (DRAFT)

**Revision:** 22 December 2026.
**Status:** read-only baseline and procedural readiness only. **NOT** permission to export real account records, modify production, purchase resources or restore a live database.

## Verified production baseline

- Supabase production project: \`hwyjxkckawewklyrzbpe\`, eu-west-2, PostgreSQL 17.6.
- Metadata-only read check on 22 December: **10 profiles, 0 stores, 0 promo codes, 0 recorded clicks, 0 votes**. This is not evidence of no visits or income.
- Five public tables (profiles/stores/promo_codes/promo_clicks/promo_votes) have RLS enabled. The query did not retrieve row contents.
- Six migration versions currently recorded by Supabase: \`20261006101203\`, \`20261006101233\`, \`20261006101302\`, \`20261007143339\`, \`20261007150716\`, \`20261008041424\`.
- Current production source remains \`77788cfc65075aa80a0ccb6cdb63c7dd5b5a6521\`. The P2 repair and Merchant Office changes are not live.
- **No verified private production archive or actual production restore.** Existing P2 synthetic restore PASS on local test fixtures, Actions run \`50932911925\`, is not proof of production recovery.

## What a backup actually covers

For Free plan projects, Supabase recommends recurring private logical exports; do **not** assume a managed daily backup. Official Supabase backup guidance:
- https://supabase.com/docs/guides/platform/backups
- https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore

Supabase's current CLI guide documents separate **roles**, **schema** and **data** exports; flags and handling must be verified using the installed CLI's \`supabase db dump --help\` immediately before authorised execution. Database contents alone do **not** recover all Storage API object bytes, Auth settings and API keys, Edge Functions, Realtime configuration, integrations, Vault encryption keys and other project-level settings. Do not claim full recoverability without these components.

## Mandatory owner approval BEFORE accessing a production export

1. Confirm one private backup operator on a trusted device, the permitted source project ID and the exact scope of records.
2. Approve a private encrypted destination **outside GitHub, GitHub Actions artifacts, ChatGPT, Vercel public outputs, general shared folders and email attachments**.
3. Approve handling for personal data: access list, encryption-key custody, retention period, restoration purpose and destruction procedure.
4. Approve a wholly independent private restore target and its **known cost** (if any). The other existing Supabase project must not be reused without separate ownership/purpose review.
5. Approve the backup tool/version, release-freeze moment, recovery-time and recovery-point objectives, and how to validate a complete archive.
6. Select an independent reviewer to inspect evidence of the source snapshot, integrity digest, permissions, schema and restore without disclosing any private row.
7. Keep credentials in private local secret storage; **never** place connection strings, passwords, service-role keys, auth identities or logs with private data in public GitHub, this document, terminal screenshots or ChatGPT.

**None of these approvals has been recorded. The export remains BLOCKED.**

## Read-only preflight, now reusable

\`supabase/tests/p0_readonly_backup_preflight.sql\` contains only a read-only transaction with metadata-only table names, RLS flags, policy counts and aggregate row counts. It does not export data, does not change data, and cannot verify backup content or operator permissions. It is also exercised against a disposable synthetic Postgres clone in GitHub CI.

Run against production only as a separately authorised read-only query, using private connection handling. Do not paste its output if it includes unexpected personal information.

## Private destination preparation (safe to perform now)

The committed offline-only check `scripts/backup/check_private_destination.sh` can inspect a directory on the owner's trusted Mac **without connecting to Supabase, accessing credentials, or creating a backup**.

To prepare a separate private directory on that Mac:

```bash
mkdir -m 700 "$HOME/Offqira-Private-Backups"
bash scripts/backup/check_private_destination.sh "$HOME/Offqira-Private-Backups"
```

If the directory already exists, review its permissions rather than overwriting them. The check refuses symlinks, Downloads/Desktop/shared/repository locations, wrong ownership, and access beyond mode 0700. It reports whether `gpg` is installed, but **directory permissions alone do not encrypt data**. Even a passing check does not approve or execute any database export. The backup destination must also be on trusted encrypted storage (for example, appropriately secured FileVault or a dedicated encrypted volume); the encryption method and key custody must be decided privately.

The same check is verified by `tests/backup-private-destination.test.mjs` in draft CI, with no live credentials. It is a path safety test, not a restore test or a full forensic audit.

## Future manual export procedure (NOT executed)

1. On the approved trusted device, install/verify the reviewed Supabase CLI and PostgreSQL client. Check current help and documentation rather than copying stale CLI flags.
2. Obtain a least-privilege, private source connection using the Dashboard's Connect flow; choose direct or session-pooler mode as documented. Never print the database password or full URL.
3. Export required role, schema and data components following the current official CLI guide; verify command exits without errors and inspect **privately** whether Auth identities, RLS/privileges, custom functions, extensions and migration history are included.
4. Encrypt each archive immediately and compute checksums; store checksums and a **non-sensitive** manifest separately. Log neither connection secrets nor row contents. Do not upload backup files to CI artifacts.
5. Inventory any Storage API objects and project configuration separately; backup of database Storage metadata alone is **not** backup of the underlying files.
6. Verify completeness, integrity, timestamp and provenance; record any discrepancies as explicit blockers.

Avoid shell tracing, environment printouts and process arguments carrying credentials. Avoid creating a downloadable archive through this ChatGPT runtime.

## Future restore rehearsal (NOT executed)

1. Use only a wholly independent private/disposable restore environment that the owner has approved; never run restore SQL against production.
2. Apply the officially supported role → schema → data sequence in the correct Supabase environment, with documented extensions, Auth configuration, trigger behaviour, RLS, function ACLs and any applicable Vault encryption-root handling. A bare Postgres clone is not equivalent to a fully operational hosted Supabase instance.
3. Compare schema, historical migration versions and safe aggregate counts; check role isolation, active/disabled merchant visibility, blocked clicks/votes and authorised login/recovery.
4. Recover Storage object bytes and any necessary app integrations/configuration separately; do not infer their presence from storage tables alone.
5. Record success/failure, recovery times, controls and missing components without publishing account data. Securely destroy temporary data and keys under the approved retention policy.

## Outstanding release/security controls

- Production project remains unchanged and P2 disabling-a-store bug is not yet fixed live.
- Supabase security checks currently flag the publicly callable \`SECURITY DEFINER\` promo click/vote RPCs, their signed-in executability, GraphQL schema discovery of permitted tables, and leaked-password protection disabled. Public callability is deliberate for some offer features; check exact authorisation, abuse resistance and fees before changing \`GRANT\` or \`REVOKE\`. [Public function guidance](https://supabase.com/docs/guides/database/database-linter?lint=0028_anon_security_definer_function_executable) and [password protection](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection).
- Vercel preview currently still points to production credentials; the fail-closed build guard must remain enabled. No paid test branch has been authorised.
- The PR #25 local tests are evidence of **synthetic** restore, not actual production backup, encryption custody or disaster recovery.

**Result: PROCEDURE DRAFTED; LIVE BACKUP NOT TAKEN; RELEASE NO-GO.**
