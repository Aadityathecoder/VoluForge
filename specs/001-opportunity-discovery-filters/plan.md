# Implementation Plan: Opportunity Discovery Filters

**Branch**: `feat/opportunity-discovery-filters` | **Date**: 2026-12-06 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/001-opportunity-discovery-filters/spec.md`

**Note**: The Spec Kit setup script reports the branch as `001-opportunity-discovery-filters` because it derives a name from the spec folder. The real Git branch is `feat/opportunity-discovery-filters`, as constitution Principle VII requires `type/short-description` branch names.

## Summary

Complete MVP feature F04 on the website's student opportunity list (`/opportunities`). Students get keyword, cause, skill and participation-mode filters that combine, see each active filter with a one-click remove link and a "Reset all" link, and see an honest error with a "Try again" link (instead of "Nothing matches") when the list fails to load. Filters live only in the page's query string.

Technical approach: move all filter rules into one pure, framework-free helper module, `lib/opportunityFilters.ts`, which parses and validates the query string, filters the already-loaded open opportunities, decides the page state (results, empty or failed), builds the cause and skill choices and builds the links for removing filters. The Server Component `app/(app)/opportunities/page.tsx` only renders what the helper returns. The helper gets the website's first unit tests, run with Node's built-in test runner, so no new dependency is added. No database, RLS or API change is needed, because visibility is already enforced by the `vf_opportunities_select` RLS policy and the existing `opportunities()` query in `lib/data.ts`.

## Technical Context

**Language/Version**: TypeScript 5.7 with `strict` mode, run by Next.js 15.5 (App Router) and React 19. Unit tests run on Node.js 22.18 or later, which strips TypeScript types natively (verified locally with Node 24.22).

**Primary Dependencies**: Existing only: Next.js, React, Tailwind CSS, `lucide-react` icons and `@supabase/ssr` (through the existing `lib/data.ts`). No new packages.

**Storage**: No change. Reads the existing `vf_opportunities`, `vf_organizations` and `vf_available_spots()` data through `opportunities()` in `lib/data.ts`. Filters are not stored.

**Testing**: New `npm test` script running `node --test` over `tests/unit/*.test.ts` (see research.md §7 for the one warning flag it uses). The tests import the pure helper directly and need no Supabase project, as Principle III requires for website helpers. Page wiring is verified by `npm run build` (type check) and a recorded manual check in `docs/evidence/opportunity-discovery-filters/`.

**Target Platform**: The website (desktop and mobile browsers), deployed on Vercel.

**Project Type**: Web application (Next.js App Router website in the repository root, Expo app in `mobile/`, which this feature does not change).

**Performance Goals**: Filtering runs on the server over the open opportunities already loaded for the page (a pilot with tens of listings). It adds no extra database round trips.

**Constraints**: No client JavaScript is needed. The filter form is a plain `GET` form and the remove links are ordinary links, so the page keeps working as a Server Component. Query values are untrusted input and must be validated (Principle II).

**Scale/Scope**: One page (`app/(app)/opportunities/page.tsx`), one new helper module, one new test file, a `package.json` script, a `tsconfig.json` option and documentation updates.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | How this plan complies | Status |
| --- | --- | --- |
| **I. One Backend, Thin Clients** | No new server or service. Filter rules live in `lib/opportunityFilters.ts`, the page in `app/` only renders. Access rules stay in the database (`vf_opportunities_select` RLS) and in the existing `opportunities()` query, and the filters can only narrow that list. The page stays a Server Component and needs no `'use client'`. The Expo app gap (no skill filter, no "In person" choice) is recorded in the spec's Assumptions as Principle I allows. | PASS |
| **II. Typed, Readable, Consistent Code** | New code is strict TypeScript with no `any` and no non-null assertions, 2-space indentation, single quotes, no semicolons, named exports and a camelCase file name in `lib/`. Styling uses existing Tailwind classes and tokens (`field`, `btn-primary`, `tag`, `panel`, `link`). Every query value is checked for type, length and allowed values at the boundary. `npm run build` must pass. See the exception below for `npm run lint`. | PASS, with one recorded pre-existing exception |
| **III. Tested Workflows** | The helper gets unit tests that need no live Supabase project. Tasks list test tasks before implementation tasks, and the tests are written first and must fail before the helper exists. Every acceptance scenario maps to a test or to a documented manual check with evidence (see `quickstart.md`). No database change, so the PGlite suite is unaffected. | PASS |
| **IV. Least Privilege and Student Privacy** | No new data is collected and filters are not stored. Visibility is unchanged: RLS and the existing query still limit the list to published, unexpired opportunities from verified organizations, and filters only remove items. The error message is generic ("We couldn't load opportunities right now.") and shows no database details. Remove and retry links are built only as same-site relative `/opportunities?...` paths. No secrets or environment variables are added. | PASS |
| **V. Deliberate, Minimal Dependencies** | No new package. Unit tests use Node's built-in `node:test` runner and type stripping instead of adding Jest, Vitest or `tsx` to the website. Icons come from the existing `lucide-react`. | PASS |
| **VI. Docs Move With the Code** | Update `docs/features.md` (F04 implementation status), `README.md` (how to run website unit tests and the Node version they need) and add manual-check evidence under `docs/evidence/`. No schema, API or environment variable changes, so `database/SCHEMA.md`, `docs/api-layer.md` and `.env*.example` stay as they are. The spec states MVP scope. | PASS |
| **VII. Small Branches, Reviewed PRs** | Work is on `feat/opportunity-discovery-filters`, created from an up-to-date `main`. Spec, plan, tasks and implementation are separate commits. No migration. The change merges through a pull request. | PASS |

**Recorded exception (Principle II, `npm run lint`)**: `npm run lint` cannot pass on `main` today. The repository has no ESLint configuration and no `eslint` or `eslint-config-next` package in `package-lock.json`, so `next lint` stops at an interactive setup prompt. This predates the feature. Fixing it means adding ESLint packages and possibly fixing existing warnings across the whole site, which is a separate `chore/` change under Principle V. For this feature, `npm run build` (which runs the TypeScript type check) and `npm test` are the required local checks. Follow-up: open an issue to add an ESLint configuration so `npm run lint` passes, and record that issue in the PR.

**Post-design re-check (after Phase 1)**: All seven principles still pass. The design adds no route handler, no database object and no client component, and the query-string contract in `contracts/discovery-query.md` only accepts four known parameters with explicit limits.

## Project Structure

### Documentation (this feature)

```text
specs/001-opportunity-discovery-filters/
├── spec.md              # Feature specification (/speckit-specify)
├── plan.md              # This file (/speckit-plan)
├── research.md          # Phase 0 decisions (/speckit-plan)
├── data-model.md        # Phase 1 entities and validation (/speckit-plan)
├── quickstart.md        # Phase 1 validation guide (/speckit-plan)
├── contracts/
│   └── discovery-query.md   # Query-string contract for /opportunities
├── checklists/
│   └── requirements.md  # Spec quality checklist (/speckit-specify)
└── tasks.md             # Ordered task list (/speckit-tasks, not created here)
```

### Source Code (repository root)

```text
app/(app)/opportunities/
└── page.tsx                  # CHANGED: renders filters, active-filter links, empty and error states

lib/
├── data.ts                   # UNCHANGED: opportunities() already returns { rows, error }
└── opportunityFilters.ts     # NEW: parse, validate, filter, choices and link helpers (pure)

tests/
├── api-live/                 # UNCHANGED: live Supabase tests
└── unit/
    └── opportunityFilters.test.ts   # NEW: node:test unit tests, no Supabase needed

docs/
├── features.md               # CHANGED: F04 website implementation status
└── evidence/
    └── opportunity-discovery-filters/
        └── README.md         # NEW: manual-check steps and recorded results

package.json                  # CHANGED: add "test" script
tsconfig.json                 # CHANGED: allowImportingTsExtensions, include tests/unit
README.md                     # CHANGED: document npm test
```

**Structure Decision**: Use the existing single Next.js project at the repository root. Rules go in `lib/` and presentation in `app/`, following constitution Principle I and the pattern of `lib/api/volunteer.ts`. Website unit tests go in a new `tests/unit/` folder next to the existing `tests/api-live/`, so the live tests and the offline tests stay apart. `mobile/`, `database/` and `ios/` are not touched.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| `npm run lint` is not run as a passing gate (pre-existing, Principle II) | The repository has no ESLint configuration or packages, so the command cannot pass on `main` before or after this feature | Adding ESLint here would add new dependencies and site-wide fixes to a discovery feature, breaking the "one logical change" rule (Principle VII). It is tracked as a separate follow-up issue. |
