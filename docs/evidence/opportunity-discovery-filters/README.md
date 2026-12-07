# Evidence: Opportunity Discovery Filters (F04, website)

Spec: [specs/001-opportunity-discovery-filters/spec.md](../../../specs/001-opportunity-discovery-filters/spec.md) · Validation guide: [quickstart.md](../../../specs/001-opportunity-discovery-filters/quickstart.md)

Branch: `feat/opportunity-discovery-filters`

## Automated checks

Run on 2026-12-06 with Node.js 24.22 on macOS.

| Check | Command | Result |
| --- | --- | --- |
| Unit tests | `npm test` | 34 tests, 34 passed, 0 failed. No Supabase project used. |
| Production build and type check | `npm run build` | Passed. "Compiled successfully" and type check passed, including `tests/unit/`. |
| Type check only | `npx tsc --noEmit -p .` | Passed with no errors. |
| Lint | `npm run lint` | Not run. Recorded exception: the repository has no ESLint configuration, so `next lint` stops at an interactive setup prompt (see plan.md). |
| Signed-out access | Open `/opportunities?skill=Tutoring&mode=remote` while signed out | Redirected to `/login?next=%2Fopportunities%3Fskill%3DTutoring%26mode%3Dremote`, so the filters are kept through sign-in. |

## Mapping of acceptance scenarios to evidence

| Spec item | Evidence |
| --- | --- |
| US1 scenarios 1–5, FR-001 to FR-004, SC-002 | `filterOpportunities` tests (each filter alone, every pair, all four, letter case, whole values) |
| FR-005 choice lists | `filterChoices` tests |
| US2 scenarios 1–4, FR-006, FR-007, SC-004 | `activeFilters` tests and manual checks M1–M3 |
| US2 scenario 5, FR-008 | `discoveryHref` tests and manual check M4 |
| FR-009 and edge cases | `parseDiscoveryFilters` tests and manual check M7 |
| US3 scenario 1, FR-010 | `discoveryView` tests and manual check M5 |
| US3 scenarios 2–3, FR-011, SC-003 | `discoveryView` and `discoveryHref` tests (M6 cannot be reproduced by hand, see quickstart.md) |
| FR-013, SC-005 | "only ever returns items from the list it was given" test, plus the unchanged RLS policy `vf_opportunities_select` |

## Manual checks

Run with `npm run dev`, signed in as a student, at `http://127.0.0.1:3000/opportunities`.

**Status (2026-12-06): not run.** A student sign-in was not available during implementation, and the author chose to skip these checks for now. They are not marked as passed. The behavior behind each one is covered by the unit tests listed above. Run them before merging and replace "Not run" with the observed result.

| # | Check | Result |
| --- | --- | --- |
| M1 | Skill + Remote filter, count matches list | Not run |
| M2 | Remove one filter keeps the others | Not run |
| M3 | Reset all | Not run |
| M4 | Reload and reopen the same URL | Not run |
| M5 | Filters that match nothing | Not run |
| M6 | Load-failure state | Covered by unit tests. Cannot be reproduced by hand (see quickstart.md). |
| M7 | `/opportunities?mode=online&q=%20` shows no active filters | Not run |
