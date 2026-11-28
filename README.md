# Centralized Professional Identity Monorepo Platform

This repository contains the centralized professional identity platform built using a Turborepo monorepo with pnpm workspaces. The layout is optimized to share validation rules, TypeScript models, configuration parameters, database client layers, and UI design components.

## Technology Stack

- **Monorepo Manager:** Turborepo with pnpm workspaces
- **Web Frontend & API Portal:** Next.js (App Router), React, TypeScript, Tailwind CSS
- **Admin Dashboard Portal:** Next.js (App Router), React, TypeScript, Tailwind CSS
- **Browser Extension Companion:** Manifest V3, Vite, React, TypeScript
- **Database Layer:** Prisma ORM connecting to PostgreSQL
- **Security & Session Auth:** Signed JWT session tokens via HttpOnly cookies
- **Validation Parser:** Zod
- **Icon Library:** Lucide React

---

## Project Workspace Directory Map

```
/
├── apps/
│   ├── web/                     # Next.js SaaS Web App (Dashboard, auth, landing)
│   ├── admin/                   # Next.js Administration Dashboard Panel (SaaS operations)
│   └── extension/               # Chrome Extension Companion (Vite, React)
├── packages/
│   ├── config/                  # Shared compiler configurations
│   ├── db/                      # Shared PostgreSQL Prisma schemas
│   ├── validation/              # Shared Zod forms schema parser rules
│   ├── types/                   # Shared TypeScript models
│   ├── ui/                      # Shared Tailwind CSS design system components
│   ├── utils/                   # Shared logger, date, and error helpers
│   └── api-client/              # Shared unified fetch client with backoff retries
└── docs/
    ├── Documentation.md         # Technical architecture guidelines
    └── Progress_Report.md       # Development progress and log
```

---

## Developer Operations

### 1. Installation
Install all dependencies across the workspace:
```bash
pnpm install
```

### 2. Environment & Database Setup
The whole monorepo uses **one** environment file: `.env` at the repository root (git-ignored).
The web app, Prisma CLI and all scripts load it from there — do not create `.env`
files inside `apps/*` or `packages/*`. Variables already set in your shell, CI or Docker
override the file.

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | yes | PostgreSQL connection string, e.g. `postgresql://postgres:<password>@localhost:5432/platform_db?schema=public` |
| `JWT_SECRET` | yes | HS256 signing key for session tokens, **at least 32 characters**. Generate: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `POSTGRES_PASSWORD` | for docker-compose | Password of the local Postgres container |
| `NODE_ENV` | no | `development` locally; Next.js sets it automatically for `dev`/`build`/`start` |
| `AI_MODEL_DIR` | no | Absolute path to the ONNX model directory (defaults to `packages/ai-model/model/...`) |
| `APP_URL` | in production | Public origin used in password-reset links, e.g. `https://app.example.com`. Required in production (the request Host header is not trusted); defaults to the request origin in development |
| `SMTP_HOST` | for email | SMTP server. When unset, no email is sent; in development the password-reset link is printed in the `pnpm dev` terminal instead |
| `SMTP_PORT` / `SMTP_SECURE` | no | Default `587` with STARTTLS; use `465` (or `SMTP_SECURE=true`) for implicit TLS |
| `SMTP_USER` / `SMTP_PASS` | for email | SMTP credentials (for Gmail: the address plus an App Password) |
| `MAIL_FROM` | no | Sender, e.g. `CareerHub <no-reply@example.com>`; defaults to `SMTP_USER` |

Then initialize the schema (these commands read the root `.env`):
```bash
pnpm --filter @platform/db db:generate
pnpm --filter @platform/db db:push
pnpm --filter @platform/db db:seed
```

### 3. Local Development Start
Launch the web app (http://localhost:3000) and the extension bundler concurrently.
Users land on `/dashboard`; ADMIN and SUPERADMIN accounts land on the separate admin console at `/admin`:
```bash
pnpm dev
```

### Admin console
`/admin` is only for `ADMIN` and `SUPERADMIN` accounts (everyone else is sent to `/dashboard`, and admins never see the user dashboard). It has an overview (KPIs with sparklines, sign-up/sign-in activity for 7/30/90 days, role and plan breakdown), user management (status tabs, search and filters, row actions, CSV export, create, change role/plan, verify email, suspend/reactivate, sign out everywhere, send reset link, delete), audit logs with readable events and CSV export, active sessions / API keys / OAuth apps with revoke, announcements, system health, and an account page. Press `⌘K` (or `Ctrl K`, or `/`) anywhere in the console to jump to a page or a user.

Permissions: nobody can act on their own account from the console; `ADMIN` manages users and moderators only; `SUPERADMIN` manages everyone; the last active super admin cannot be demoted, suspended or deleted. Every action is written to the audit log.

Promote an existing account from the command line:
```bash
node packages/db/scripts/set-role.mjs --email someone@example.com --role SUPERADMIN
```

### 4. Compilation Build Check
Check for TypeScript compilation safety and bundle all production assets:
```bash
pnpm build
```
