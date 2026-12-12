# Complete opportunity discovery filters on the website (F04)

Spec: [specs/001-opportunity-discovery-filters/spec.md](https://github.com/Aadityathecoder/VoluForge/blob/feat/opportunity-discovery-filters/specs/001-opportunity-discovery-filters/spec.md)

## What changed

- Students on `/opportunities` can filter by keyword, cause, **skill** and **remote or in-person** mode. Filters combine, and the keyword also searches an opportunity's cause and skills.
- Each active filter is shown as a link that removes only that filter, with a **Reset all** link. Filters live in the page address, so reload, bookmark and share keep them.
- When the list fails to load, the page shows a generic error and a **Try again** link that keeps the filters, instead of the old, misleading "Nothing matches that search". When nothing matches, the empty state explains how to broaden the search.
- The filter rules live in a new pure helper, `lib/opportunityFilters.ts`. The page only renders what it returns.
- The website gets its first unit tests (`npm test`, `tests/unit/`), using Node's built-in test runner. No new packages.
- Docs: F04 implementation status in `docs/features.md`, `npm test` in `README.md`, evidence in `docs/evidence/opportunity-discovery-filters/`.

## Why

F04 in `docs/mvp.md` requires skill and participation-mode filters, visible active filters that can be cleared, and filters that survive a failed load with a retry. The website only had keyword and cause, and a loading failure told students that no service matched them.

## How it was tested

- `npm test`: 34 of 34 unit tests pass with no Supabase project.
- `npm run build`: passes, including the type check of `tests/unit/`.
- Manual checks M1–M7 from `specs/001-opportunity-discovery-filters/quickstart.md` have **not been run yet** (no student sign-in was available). Their status is recorded as "Not run" in `docs/evidence/opportunity-discovery-filters/README.md` and must be completed before merge.
- No screenshot yet: the page needs a signed-in student account, so screenshots will be added when the manual checks are run.

## Constitution review

- **I.** No new server. Rules in `lib/`, rendering in `app/`, still a Server Component. Visibility is unchanged (RLS `vf_opportunities_select` and `opportunities()`), and filters only narrow the list. The Expo app gap (no skill filter, no in-person choice) is recorded in the spec.
- **II.** Strict TypeScript with no `any` or `!`. Every query value is validated. Existing Tailwind tokens only.
- **III.** Tests were written before each helper and failed first. Acceptance scenarios map to tests or recorded manual checks.
- **IV.** No new data collected or stored. Generic error text. All produced links are same-site `/opportunities` paths.
- **V.** No new dependency.
- **VI.** Docs updated in this PR.
- **VII.** Branch `feat/opportunity-discovery-filters`, one logical change per commit, no migration.

## Recorded exception

`npm run lint` cannot pass on `main`: the repository has no ESLint configuration and no `eslint` or `eslint-config-next` package, so `next lint` stops at an interactive setup prompt. This predates the feature. Follow-up issue: [#27 Add an ESLint configuration so `npm run lint` passes](https://github.com/Aadityathecoder/VoluForge/issues/27).

🤖 Generated with [Claude Code](https://claude.com/claude-code)
