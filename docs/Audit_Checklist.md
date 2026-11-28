# Audit Fix Checklist

Generated from the full security / correctness / performance audit (2026-11-01).
Status legend: `[ ]` pending · `[x]` done · `[-]` deferred (needs a product decision, see note).

## A. Web app — security

- [x] A1. Brute-force protection on `/api/auth/login` and `/api/auth/register` (strict per-IP bucket in proxy)
- [x] A2. Remove hardcoded fallback JWT secret in `apps/web/proxy.ts`
- [x] A3. Hash API keys (SHA-256) — schema `keyHash`, lookup by hash, update create script + routes
- [x] A4. URL fields accept only `http(s)` (blocks `javascript:` / `data:` stored XSS)
- [x] A5. Email normalization (trim + lowercase) in login/register schemas
- [x] A6. Password policy: min 8 everywhere, max 128; name max 100
- [x] A7. OAuth: real authorization codes (stored, single-use, expiring), hashed client secrets, constant-time compare, access tokens issued as scoped API keys
- [x] A8. CSP: drop `unsafe-eval` in production
- [x] A9. Change-password revokes all other sessions
- [x] A10. Delete-account requires current password
- [x] A11. Purge expired sessions (opportunistic on login)
- [x] A12. Zod validation for `/api/extension/telemetry`, `/api/dataset`, `/api/experiments`, `/api/profile-variants`
- [x] A13. Rate limiter: bounded map with eviction, first hop of `x-forwarded-for`
- [x] A14. Bounded arrays/strings: `technologies`, resume structure ID arrays, AI descriptor `.max()`
- [x] A15. `z.coerce.date()` no longer turns `null` into 1970 (all date fields)
- [x] A16. Document env vars — now in README (single repo-root `.env`; per-app copies and `.env.example` removed, see G1)

## B. Web app — correctness & performance

- [x] B1. Resume download: split descriptions on real newlines
- [x] B2. Dashboard page: run the 4 queries in parallel
- [x] B3. Dedupe per-request session/user lookups with React `cache()`
- [x] B4. Remove unused workspace deps (`api-client`, `profile-engine`) from web app
- [x] B5. Remove duplicate `@@index` on already-unique `Session.token`, `ApiKey.key`
- [x] B6. Register: handle unique-constraint race (P2002) as 400, not 500

## C. Chrome extension

- [x] C1. Narrow `host_permissions` / content-script `matches` (backend origin + supported job boards; `activeTab` covers everything else on click)
- [x] C2. Validate backend URL (https or localhost only); unify `backend_url` / `apiEndpoint`
- [x] C3. Validate `sender` in background `onMessage`
- [x] C4. Clear profile cache on logout for the real backend domain
- [x] C5. Replace `innerHTML` interpolation with DOM APIs (approvalEngine, ai/approval)
- [x] C6. `submitFeedback` unhandled rejection; popup `new URL('')` crash
- [x] C7. Performance: stop MutationObserver after a bounded window; cache shadow-root walk per scan
- [x] C8. Stop emitting compiled `.js/.d.ts/.map` into `src/` (`noEmit`), untrack them, gitignore
- [-] C9. Dead subsystems (~1,800 lines: learning/, dataset/, content/ai/, autofill-pipeline, semantic-analyzer) — listed in research docs, deletion is your call

## D. Shared packages

- [x] D1. Benchmark: fix double-counted false negatives; non-zero exit on regression
- [x] D2. Hybrid mapper: real weighted fusion instead of `max`
- [x] D3. ai-model: clear prediction cache on hot-reload; don't dispose a session that in-flight requests still hold
- [x] D4. api-client: retry only idempotent requests / network errors
- [x] D5. Keyword matcher: precompute alias token sets once
- [x] D6. profile-engine `DateFormatter`: UTC-safe dates; phone regex without `/m`

## E. Repo / CI / docs

- [x] E1. CI: pnpm 10.14.0 (lockfile v9); add type-check step
- [x] E2. `lint` scripts: `next lint` no longer exists in Next 16 → `tsc --noEmit`
- [x] E3. Untrack `tsconfig.tsbuildinfo`; gitignore
- [x] E4. Security_Guidelines.md: make claims match code (API key hashing, rate limiting scope, extension permissions)
- [-] E5. Mock AI features (ATS, optimize, cover letter) return canned text — product decision
- [x] E6. `apps/admin` (port 3001) was a static mock — hardcoded numbers, no login check, dead links/logout → deleted. The real admin panel is `apps/web` `/dashboard/admin` (live DB metrics, ADMIN role enforced). Removed its Dockerfile/README/architecture references and the now-unused `BRANDING.adminTitle`
- [-] E8. `@platform/api-client` has no consumers left (web dropped it earlier, admin was the last user) — delete or keep is your call
- [-] E7. 22MB ONNX model as plain git blob — consider Git LFS

## F. CI follow-ups (found on first GitHub Actions runs)

- [x] F1. `@platform/semantic-engine` exposed types from `dist/`, which does not exist when `typecheck` runs → types now resolve from `src/`; fixed the strict-mode type gaps this exposed
- [x] F2. `JWT_SECRET` checked at import time broke `next build` (page-data collection imports every route; Turborepo strict env mode also filters undeclared vars) → secret resolved lazily on first sign/verify, still fails closed at runtime
- [x] F3. `turbo.json` declares build/dev env (`env` + `passThroughEnv`) so `BUILD_STANDALONE` etc. reach tasks
- [x] F4. `@platform/ai-model` "build" was a no-emit `tsc` (Turbo "no output files" warning) → removed; covered by `typecheck`
- [x] F5. `export *` over CommonJS `@prisma/client` (Turbopack warning) → explicit runtime exports + `export type *`

## G. Environment consolidation

- [x] G1. One `.env` at the repo root instead of four identical copies (root, apps/web, apps/admin, packages/db) plus `.env.example`. `packages/config/load-env.cjs` loads it for the web app and every DB script; Prisma CLI runs through `packages/db/scripts/with-env.mjs`. Shell/CI/Docker variables still take precedence.

## H. Auth follow-ups

- [x] H1. "Forgot password?" on /login was a dead `href="#"` with no backend → real reset flow: `PasswordResetToken` table (SHA-256 only, 30 min, single-use, atomic claim, newest-only), `/forgot-password` + `/reset-password` pages and APIs, SMTP mailer via nodemailer 10 (patched; dev prints the link in the `pnpm dev` terminal when SMTP is not set), identical response body + timing for unknown emails (`after()`), 1 email/account/min, credential-route rate limit, all sessions revoked on reset, links built from `APP_URL` not the Host header, reset page `no-referrer` + `noindex`, audit log entries. Verified end-to-end on a throwaway account (removed afterwards)
- [x] H2. `db:seed` gave the admin `password123` while `seed-admin.mjs` (and the current DB) use `admin123` → seed aligned to `admin123`

## I. Separate admin console + UI refresh

- [x] I1. Schema: `User.suspendedAt` / `suspendedReason` / `lastLoginAt`, indexes on `User(createdAt)` and `User(role)`; `AuditLog.targetId` (who an admin action was about) + indexes for per-action time ranges
- [x] I2. Suspension is enforced everywhere: login refuses, all sessions revoked on suspend, `getSession()` rejects, API keys / OAuth tokens rejected
- [x] I3. Role-based routing: ADMIN/SUPERADMIN land on `/admin`, everyone else on `/dashboard`; admins never see the user dashboard; old `/dashboard/admin` redirects; proxy guards `/admin`
- [x] I4. Auth pages redesigned (login, register, forgot, reset): shared split-screen layout, show/hide password, password strength meter
- [x] I5. Admin shell: own layout, sidebar with active state, top bar (global user search, theme toggle), mobile drawer, toasts; plus a "My account" page so admins can change their own password
- [x] I6. Overview: KPI cards, 30-day signups/logins chart, role and plan breakdown, recent signups, recent activity
- [x] I7. Users list: search, role/status filters, sort, pagination, CSV export (spreadsheet-formula safe)
- [x] I8. User detail + actions: change role, change plan, verify email, suspend/reactivate with reason, force logout, send reset link, delete (type email to confirm). Rules: no actions on yourself, ADMIN manages only USER/MODERATOR, SUPERADMIN manages everyone, the last SUPERADMIN cannot be removed. Every action audit-logged
- [x] I9. Create user (role limited by your own role; optional set-password email)
- [x] I10. Audit log viewer: filter by action / user / date, pagination, CSV export
- [x] I11. Security: all active sessions and API keys with revoke; OAuth clients list
- [x] I12. Announcements: send an in-app notification to everyone or one role
- [x] I13. System health: DB latency, config checks (JWT, SMTP, APP_URL), AI model status, data volumes, one-click cleanup of expired sessions / reset tokens / OAuth codes
- [x] I14. User dashboard: own shell without admin links, active nav state
- [x] I15. Seeded admin is SUPERADMIN; existing `admin@platform.com` promoted
- [x] I16. Verify: typecheck, build, 63/63 end-to-end checks (routing per role, every admin action, permission denials, suspension, CSV formula escaping, delete) on throwaway accounts that were removed afterwards; screenshots reviewed in dark, light and mobile (fixed a mobile overflow found there)

## J. Professional redesign (round 2)

- [x] J1. Brand: solid logo mark (no gradient) + matching favicon (tab showed a "P"); gradients removed everywhere (logo, avatars, auth panel, headers, resume button)
- [x] J2. No subtitles: page/panel description lines removed on admin, auth and user-dashboard pages
- [x] J3. Admin shell: inset layout, grouped sidebar with active indicator + hover states, account menu at the bottom (my account, theme, sign out), breadcrumbs, ⌘K command palette (pages + live user search), mobile drawer
- [x] J4. Overview: clickable KPI cards with sparklines and change chips, activity chart (sign-ups / sign-ins, 7/30/90 days, crosshair tooltip), role and plan breakdown bars, recent sign-ups, readable activity feed
- [x] J5. Users: status tabs with counts, dropdown filters, row action menu (view, copy email, reset link, sign out, suspend/reactivate), polished table
- [x] J6. User detail: header with actions, tabs (overview, sessions, API keys, activity), details + manage cards, danger zone
- [x] J7. Audit logs: readable event sentences with icons, expandable details, refined filters
- [x] J8. Sessions & keys tabs, announcement composer with audience picker, system status cards, my account, add-user role picker
- [x] J9. Auth pages: solid brand panel with product preview, title-only forms, icon inputs
- [x] J10. User dashboard shell matches the new design
- [x] J11. Performance: route loading skeletons, server-rendered tabs and filters, charts aggregated in SQL, minimal client JS
- [x] J12. Verify: typecheck 11/11, web + extension builds, 73/73 end-to-end API checks, 13/13 in-browser interaction checks (⌘K navigation and user search, filter menus, theme switch, keyboard menus: arrows / Escape / focus return), screenshots reviewed in light, dark and mobile with ~30 temporary accounts (removed afterwards). Bugs found and fixed during review: row menus opened at the screen edge, keyboard-opened menus did not receive focus, KPI sparklines overlapped chips on phones, chart labels collided on phones

## K. Data collector rebuild (dataCollector/, new dataset)

- [x] K1. Back up source, raw snapshots, old exports and the database to `dataCollector/dataset/backups/legacy-2026-11-09/` (the folder has no git history)
- [x] K2. Shared pipeline rules (`packages/types/src/pipeline.ts`): text cleaning, PII removal, junk gate, form kind, label suggestions with word boundaries, model text template
- [x] K3. Database: quality/review/signature columns, portal block list, nullable label until reviewed
- [x] K4. Extension extractor rewrite: iframes, Shadow DOM, custom widgets, div labels, radio groups, real visibility, nearest heading, no work on any tab until a capture starts
- [x] K5. Extension background + popup: own login token, session bound to one site, honest results, saved settings, live preview of what will be saved
- [x] K6. Ingest: rejects junk before storing, one row per field per portal, no auto-approve, rule output stored only as a suggestion
- [x] K7. Remove the scripts and routes that approve everything automatically
- [x] K8. Admin console: overview from real numbers, capture log, portals (block/unblock), cleaning pipeline, review queue, readiness, build and export
- [x] K9. Dataset build: label scheme, miscellaneous cap, split by portal, leakage check, dataset card, checksums
- [x] K10. Old data: 5,441 rows reduced to 597 useful fields, every label reset to pending, the rest deleted (backup kept)
- [x] K11. Verify: production build, `npm run dev`, 18/18 unit tests, 65/65 end-to-end checks with the real extension loaded in Chrome (iframe, Shadow DOM, div labels, radio groups, no typed values or personal data stored, duplicates, blocked sites, cleaning re-run, review, dataset build, no leakage), screenshots reviewed in light, dark and phone. Bugs found and fixed during verification: search boxes treated as application forms, connection drops on long update chains, a timer reopening a finished session, useful rows rejected on re-run, popup site name collapsing, bare "Title" suggested as job title
- [ ] K12. Second reviewer labels a sample for Cohen's kappa (needs a second person)
- [ ] K13. Live scanner in `apps/extension` must use the same extraction as the collector before retraining

## L. Every form type (collector first, then model, then filler)

- [x] L1. Taxonomy for all form types (152 labels in 19 groups): identity, family, addresses, education, experience, projects, certifications, languages, references, diversity, screening, consent, general forms
- [x] L2. Extractor: custom radios, checkboxes, switches, sliders and dropdown buttons (Google Forms, Workday, MUI), option values, field order, repeat sections, wizard steps, form platform, widget library, date and phone formats
- [x] L3. Gate no longer rejects survey-style forms, one-question-per-page forms, sliders or Google Forms
- [x] L4. Label suggestions for the new classes, using the section a field sits in
- [x] L5. Database, ingest, cleaning and dataset export carry the new features
- [x] L6. Admin console: per-class targets (core 100/300, rare 30/100) and coverage by form type, platform and widget; collection guide in `dataCollector/COLLECTION_GUIDE.md`
- [x] L7. Verify: 23/23 unit tests, production build, 86/86 checks with the real extension in Chrome (Google Forms style custom radios and checkboxes, dropdown button, switch, slider, wrapped combobox, option values, date format and part, field order, repeat section, wizard step, survey of only radios kept, one-question page kept, sidebar filters rejected, text_v2 export). Bugs fixed on the way: "filters" plural not seen as a filter, sidebar checkboxes outside a form not detected
- [ ] L8. User collects and labels the new dataset
- [ ] L9. Retrain the model on the new dataset with a saved script
- [ ] L10. CareerHub: bring the live scanner in line with the collector
- [ ] L11. CareerHub: expand the filler and profile to every field class and widget type
