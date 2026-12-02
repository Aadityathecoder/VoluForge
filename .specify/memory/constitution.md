# VoluForge Constitution

VoluForge connects high-school students with nonprofits: a verified nonprofit publishes an
opportunity, a student applies and is accepted, the student records service, the nonprofit
verifies it, and the student exports a verified service record. Every rule below protects the
trustworthiness of that record.

## Core Principles

### I. One Backend, Thin Clients (Architecture and Design Patterns)

- The Next.js 15 App Router website (`app/`, `components/`, `lib/`) and the Expo app
  (`mobile/`) MUST share one Supabase backend. A feature MUST NOT add a second server, an
  Express/Python service, or a client-only copy of a workflow rule.
- Code MUST stay in its layer: presentation in `app/` and `components/`; workflow, validation
  and data access in `lib/` (for example `lib/api/volunteer.ts`) or server actions and route
  handlers; schema, constraints, RLS policies and workflow functions in `database/migrations/`.
- Visual components MUST NOT contain authorization or state-transition logic. A rule that
  matters, such as who may approve hours or which status may follow which, MUST be enforced on
  the server and, where possible, by a database constraint, RLS policy or SQL function.
- Server Components are the default. A component becomes `'use client'` only when it needs
  browser state or events.
- Totals, such as approved hours, MUST be recomputed from stored records. Values sent by the
  browser are never trusted.
- The website and the Expo app can drift apart. A shared workflow change MUST either update both
  clients or record the gap in the feature's spec.

**Rationale:** the product's value is a verified record. If a rule lives only in a hidden button,
the record can be forged.

### II. Typed, Readable, Consistent Code (Code Quality and Conventions)

- All new application code MUST be TypeScript with `strict` mode on (already set in both
  `tsconfig.json` files). `any` and non-null assertions (`!`) need a one-line comment
  explaining why they are safe.
- Follow the existing style: 2-space indentation, single quotes, no semicolons, named exports
  for shared helpers, PascalCase component files in `components/`, and camelCase utility
  files in `lib/`.
- Styling uses Tailwind CSS classes and the existing design tokens. One-off inline styles and
  new CSS frameworks are not allowed.
- Validate every external input at the boundary (request bodies, query parameters, form data,
  route IDs) with explicit checks for type, length and format, as in `lib/api/volunteer.ts`.
- Functions SHOULD do one thing. Dead code, commented-out blocks and unused files MUST be removed
  rather than left behind.
- `npm run lint` and `npm run build` MUST pass on the website. `npm run typecheck` MUST pass in
  `mobile/`.

**Rationale:** a small student team needs code that any member can read and safely change.

### III. Tested Workflows (Testing Requirements)

- Every change to a workflow rule (application status, service-entry review, organization
  verification, permissions) MUST include an automated test that would fail without the change.
- Database changes MUST pass the isolated PGlite suite in `database/tests` (`pnpm test`), which
  also checks that mirrored migrations stay identical. RLS changes MUST add a regression case
  that proves the wrong role or organization is denied.
- Mobile domain logic MUST be covered by `mobile/tests` (`npm test`). Website helpers and API
  routes MUST be covered by unit tests that need no live Supabase project.
- Live tests against a hosted Supabase project (`tests/api-live`) are allowed only against a
  dedicated test project, with `API_TEST_DATABASE=true` set on purpose.
- A bug fix MUST start with a test that reproduces the bug.
- Each spec's acceptance criteria MUST map to at least one test or one documented manual check
  with recorded evidence (`docs/evidence/`).

**Rationale:** authorization bugs are silent. Only a test that tries the forbidden action
catches them.

### IV. Least Privilege and Student Privacy (Security and Privacy) — NON-NEGOTIABLE

- Users are minors. Collect only the data a feature needs. Never expose a student's contact
  details, hours or proof to anyone except that student, the owning nonprofit's staff and
  administrators.
- Every table MUST have Row Level Security enabled with explicit policies. Server code MUST also
  confirm the session, role, organization membership and record ownership. Hiding a control in
  the UI is never a security check.
- Secrets live only in `.env.local` or Vercel environment variables and MUST NEVER be committed.
  The Supabase service-role key MUST NEVER be used in client code or in `NEXT_PUBLIC_*`
  variables. `.env.example` files hold placeholders only.
- Roles and organization verification MUST be granted only by trusted server or database code,
  never from signup metadata or client input.
- Service-proof files MUST be stored in private buckets and served only through short-lived
  signed URLs.
- Error responses MUST be generic (`Record not found.`, `Database request failed.`) and MUST NOT
  leak SQL, stack traces or other users' data.
- Redirects such as login `?next=` MUST allow only same-site relative paths. State-changing
  requests MUST reject foreign `Origin` headers.
- Approvals, rejections, suspensions and verification decisions MUST write an audit event.
  History is archived, not destructively deleted.

**Rationale:** VoluForge handles minors' data and produces records that schools and colleges may
trust. A single leak or forged approval would undermine the whole product.

### V. Deliberate, Minimal Dependencies (Dependency Management)

- Before adding a dependency, check whether the platform (Next.js, React, Supabase, Expo) or an
  existing package already covers the need. Every new package MUST be justified in its PR.
- The website uses npm with a committed `package-lock.json`. `mobile/` and `database/tests` use
  pnpm with their own committed lockfiles. Do not mix package managers inside one package.
  Installs in CI and setup docs use `npm ci` or the frozen-lockfile equivalent.
- Expo packages MUST be installed with `npx expo install` so their versions match the Expo SDK.
- Test-only engines (for example PGlite) stay in their own test package and MUST NOT ship in the
  website bundle.
- AI providers (OpenRouter, OpenAI, Anthropic) are optional. The core service-verification loop
  MUST keep working when no AI key is set.
- Major version upgrades (Next.js, React, Expo SDK, Supabase clients) go in a dedicated PR and
  MUST pass the full build and test suite.

**Rationale:** each dependency adds attack surface and upgrade cost for a small team.

### VI. Docs Move With the Code (Documentation Requirements)

- A PR that changes behavior MUST update the docs that describe it, in the same PR. That
  includes `README.md`, `docs/features.md`, `docs/api-layer.md`, `database/SCHEMA.md` and
  `mobile/docs/` as relevant.
- New environment variables MUST be added to the matching `.env*.example` file with a comment.
- Schema changes MUST update `database/SCHEMA.md`, covering the ERD, the data dictionary and
  the access model.
- Every new feature starts as a Spec Kit spec (`/speckit-specify`) with a plan and tasks. Specs
  MUST state what is in and out of MVP scope as defined in `docs/mvp.md`.
- Docs MUST label planned or prototype features as such. Never describe unbuilt work as
  finished.
- Comments explain *why*, not *what*. Non-obvious security or workflow decisions MUST have a
  short comment at the point of enforcement.

**Rationale:** the docs are graded deliverables and the team's shared memory. Stale docs mislead
both reviewers and future contributors.

### VII. Small Branches, Reviewed PRs (Version Control and Code Review)

- `main` MUST always build and stay deployable. Never commit directly to `main`.
- Work happens on short-lived branches named `type/short-description`. Types are `feat/`,
  `fix/`, `chore/`, `docs/`, `cleanup/` and `app/`, for example `chore/speckit-setup`.
- Commit messages are imperative and describe the change ("Block open redirects through the
  login ?next= parameter"). One logical change per commit.
- Every change merges through a pull request that states what changed, why and how it was
  tested. Required checks (lint, typecheck, tests, build) MUST pass before merge.
- Reviewers, human or AI, MUST check each PR against this constitution, especially Principle IV.
  AI-generated code MUST be read and understood by the author before it is committed.
- Database migrations are append-only. Never edit a migration that has already been applied.
  Add a new timestamped migration (`YYYYMMDDHHMM_description.sql`) instead.

**Rationale:** small, reviewed changes are easier to test, roll back and grade, and they keep
the demo build stable.

## Technology and Platform Constraints

- **Website:** Next.js 15 App Router, React 19, TypeScript, Tailwind CSS, Lucide icons, hosted
  on Vercel.
- **Mobile:** Expo (React Native) in `mobile/`, sharing the same Supabase project. The SwiftUI
  app in `ios/` is an experiment and is not part of the MVP.
- **Backend:** Supabase Auth, PostgreSQL with RLS, and private Storage. Canonical migrations live
  in `database/migrations/`. Copies mirrored into `mobile/supabase/migrations/` MUST stay
  byte-identical.
- **Legacy:** `database/schema.sql` and the community-needs / project-kit screens are a legacy
  prototype. New features MUST use the `vf_` volunteer-service schema and MUST NOT copy the
  legacy access model.
- **Out of MVP scope:** school-information-system integrations, payments, maps, calendar sync,
  background checks and push notifications. Adding any of these requires a constitution
  amendment.

## Development Workflow and Quality Gates

1. **Specify:** describe the feature and its acceptance criteria with `/speckit-specify`, and use
   `/speckit-clarify` when requirements are unclear.
2. **Plan:** `/speckit-plan` MUST include a Constitution Check that lists every principle the
   feature touches, especially security (IV) and testing (III).
3. **Tasks:** `/speckit-tasks` lists test tasks before implementation tasks.
4. **Implement:** `/speckit-implement` on a feature branch. Run lint, typecheck, tests and build
   locally before pushing.
5. **Review and merge:** open a PR, pass the checks, review against this constitution, then
   merge into `main`.

## Governance

- This constitution overrides conflicting habits, templates or AI suggestions. If a spec or plan
  conflicts with it, the plan changes, or the constitution is amended first.
- **Amendments** are made by a PR that edits this file, explains the reason and updates any
  affected docs or templates. The project owner must approve it.
- **Versioning** follows semantic versioning. MAJOR removes or redefines a principle. MINOR adds
  a principle or section or materially expands one. PATCH covers wording and clarifications.
- **Compliance:** every PR review checks the changes against these principles. Any exception
  MUST be written in the PR with a reason and a follow-up issue.
- Runtime guidance for AI coding agents lives in `.claude/skills/` and in Spec Kit templates,
  which MUST stay consistent with this document.

**Version**: 1.0.0 | **Ratified**: 2026-12-02 | **Last Amended**: 2026-12-02
