# Offqira — P0/P1 release evidence and environment boundary

**Revision:** 21 December 2026. **Status:** WORKING REVIEW ONLY. Production is deliberately unchanged. Current integration candidate: PR #22. This document is not a release authorization.

## Production baseline to preserve

- Production commit before this work: `77788cfc65075aa80a0ccb6cdb63c7dd5b5a6521`.
- Main production Supabase project reference: `hwyjxkckawewklyrzbpe` (public ref; no keys in this document).
- Production migration ledger observed: R1 three migrations, R1 index, R2 policies, October public-read hotfix (six total).
- Current business inventory on 21 December 2026: 10 profiles / 0 stores / 0 promos / 0 recorded clicks / 0 votes.
- Company setup and commercial release **blocked** pending independent legal/operational decisions. £0 new paid services.

## Environments and fail-closed rules

| Context | Target database | Allowed tests | Changes allowed |
| --- | --- | --- | --- |
| Production main | Existing hosted production project | Read-only baseline verification without private data disclosure | No migration, release, seed, user or offer creation until a separate approved release |
| GitHub PR CI | Disposable Postgres + loopback PostgREST and local Supabase Auth | Unit, RLS, migrations, auth, synthetic users and browser journeys | Local/disposable only |
| Local developer machine | Fresh disposable local Supabase | Test accounts/offer fixtures only | Local only |
| Hosted Vercel Preview | A truly isolated, explicitly identified test Supabase project **only after configured** | Limited tests in that isolated backend | No hosted preview access to production data |

Build-time guard in `next.config.mjs` fails non-production builds that use the known production Supabase host. This guard supplements scoped environment variables and role keys. **Do not bypass it by changing the project ID without creating a genuinely isolated backend.** A blocked Vercel preview is intentional until configuration is corrected.

## Mandatory candidate tests before any release decision

- [ ] `package.json` and lockfile resolve to a currently patched compatible Next.js version (at least 16.5.2 for December security update) with matching eslint-config-next.
- [ ] `npm ci`, `node --experimental-strip-types --test tests/*.test.mjs`, typecheck, lint, build pass on the **same final candidate SHA**.
- [ ] Existing P2 SQL visibility, live PostgREST public-route smoke, disabled-parent-store checks and chronological migration replay pass.
- [ ] P3 real local Supabase Auth/browser suite is integrated and rerun on same candidate, not merely linked to historical PR #18 success.
- [ ] A documented private backup/restore rehearsal with exact data classification and recovery limits, and an independently reviewed forward migration sequence.
- [ ] Auth confirmation/recovery return paths are internal; invalid links and expired sessions fail safely.
- [ ] No privileged database service role in public/preview app code; all merchant mutations use authenticated tenant-scoped controls.
- [ ] Shopper/merchant/admin role flows tested with legitimate and unauthorized accounts, including cross-tenant denial.
- [ ] Offqira public copy, canonical domain, sitemap and empty-state CTA reflect actual features and inventory.
- [ ] No claim of paying merchants, revenue, live offers, incorporation or SEIS clearance without fresh proof.
- [ ] Reviewed legal/privacy/offer terms; proper hosted commercial plan/provider and monitoring; exact operator identity disclosed where legally required.
- [ ] Explicit owner-approved release decision, migration/recovery runbook and independent post-release checks.

## Before changing Vercel environment settings

Inventory **names and scopes only**, never print or store values of privileged secrets. Separate Vercel Preview/Development from Production. Use a disposable test backend, distinct authorization/session cookies and test-only data; do not purchase a Supabase branch without new approval. Re-verify build-time guard and PR preview with test-only settings.

## Rollback cautions

A Vercel rollback alone cannot undo a database schema migration. Reverse migrations may re-enable the disabled-store security gap; never call that state a successful rollback. Prepare safe forward-repair and recoverability evidence before any hosted migration.

## Release command boundaries

Review-only PR #22 must stay draft. No branch merging, production promotion, live migration, paid hosting change, DNS change, investor outreach or merchant publication is triggered by this document.

## Evidence register

- Audit report: `Offqira_Full_Audit_2026-12-21.pdf` (private ChatGPT Library / promo code 4).
- Audit tracker: `Offqira_Audit_Action_Tracker_2026-12-21.xlsx`.
- P2 historic suite PR #14: https://github.com/lopushniakoleksij-png/nextjs-with-supabase/pull/14
- P3 real local Auth suite PR #18: https://github.com/lopushniakoleksij-png/nextjs-with-supabase/pull/18
- New integrated branch PR #22: https://github.com/lopushniakoleksij-png/nextjs-with-supabase/pull/22
- Next.js December 2026 security release: https://nextjs.org/blog/december-2026-security-release

## 22 December 2026 — isolated-preview decision and test coverage

- GitHub account 2FA was enabled by the founder. Recovery/authenticator replacements are a private account-security step; do not record the secret material in this repository.
- Vercel draft preview builds failed with `Offqira isolation: refusing non-production build against production Supabase`. This is the **intended** fail-closed safeguard, not proof of broken application compilation. Keep it enabled.
- Vercel project exposes 14 environment variable **names and scopes** across production/preview/development, including privileged database/service-role credentials. Values were not obtained; no Vercel configuration was changed.
- The connected Promo Supabase account currently lists **two active projects**, one identified as the production application and one distinct project whose purpose is unverified. Do not silently repurpose or delete that second project.
- Current Supabase Free limits allow two active projects. A new hosted preview branch may incur hourly compute charges. Therefore **hosted database creation is blocked** by the £0/no-paid-branch constraint. It is not acceptable to re-point the preview to any unrelated or production backend.
- Until a genuinely separate hosted test backend is available, the release test strategy is **disposable local Supabase/Auth on GitHub Actions**, with no production credentials or cross-tenant data. Hosted Vercel previews intentionally remain unavailable. This is not equivalent to accepting a production release.
- The `p3-3-real-auth.yml` `pull_request.paths` filter was widened to include dependency manifests, authentication, Supabase client, migrations, public and merchant components, and the workflow itself. A dependency-only release candidate must exercise the real local merchant integration suite rather than skip it.
- At the final candidate SHA, require GitHub CI and P3 local Auth/merchant tests to pass, plus release owner review, before any hosted config change or deployment.

### Separate future choices (none approved by this update)

1. Stay with £0 GitHub-runner tests and no hosted preview while implementing non-hosted readiness work.
2. Obtain explicit owner approval of a genuinely standalone **free** preview project only after verifying an unused entitlement and confirming which organisation owns it.
3. If a paid resource is ever proposed, quote its complete cost and secure a separate purchase decision **before** creating it.

The isolated-preview release gate remains **OPEN**. Production and both existing hosted Supabase projects are unchanged.
