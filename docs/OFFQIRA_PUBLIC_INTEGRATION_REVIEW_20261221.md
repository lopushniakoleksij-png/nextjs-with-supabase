# Offqira branded homepage integration — 21 December 2026

**Status:** Draft QA only; no production release, hosted Supabase migration, DNS change, company registration or paid service.

## Integrated source
- Starting point: P3 integration PR #23 on patched P0/P2 repair PR #22.
- Responsive public design adapted from PR #21, replacing the old generic homepage.
- **Critical filter retained:** `stores!inner(name, slug)` and `.eq("stores.is_active", true)` are present in the approved/active/unexpired offer query. This explicitly retains parent-store filtering from PR #14.
- CTA wording softened to **View offer availability**, which remains accurate when there are zero real offers.
- Canonical branding in `app/layout.tsx`; robots and sitemap use `https://offqira.com` rather than historical Vercel deployment alias.
- Full merchant navigation and payment/registration have NOT been launched.

## No-go gates
- [ ] CI (Next.js 16.5.2 install, typecheck, lint, build, P2, P3, real local Auth/tenant E2E) on the exact branded candidate.
- [ ] Test page navigation, link semantics, keyboard focus, footer and mobile Safari.
- [ ] Verify historical P2 public smoke tests still pass after changing exact homepage copy; update fixture expectations only if facts stay valid.
- [ ] All actual offers in an isolated test backend prove that disabled stores never expose cards, clicks, votes or outbound redirects.
- [ ] Vercel preview has **a separate Supabase test backend**; intentionally reject previews that resolve to production until fixed.
- [ ] Final operator/contact/privacy/terms accuracy, hosting-commercial-use review, legal name/brand clearance, evidence of a monitored contact channel.
- [ ] Explicit owner release authorization and separate approved production change window; this draft provides no approval.

## Commercial truth
- Offqira Ltd is a **proposed** England-and-Wales company, formation waiting for payment.
- No verified merchant supply, published offers, customer sales, revenue, investment or SEIS status.
- Do not claim otherwise based on test fixtures or passing automated checks.
