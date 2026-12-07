# Quickstart: validating Opportunity Discovery Filters

## Prerequisites

- Node.js 22.18 or later (needed for `npm test`, which runs TypeScript test files directly).
- Website dependencies installed with `npm ci`.
- For the manual checks only: `.env.local` pointing at a Supabase project that has the `vf_` schema, a student account you can sign in with, and at least three published opportunities from a verified organization with different causes, skills and remote/in-person settings.

## Automated checks

```bash
npm test
```

Expected: every test in `tests/unit/opportunityFilters.test.ts` passes. No Supabase project or network access is needed.

```bash
npm run build
```

Expected: the build finishes and the type check passes, including `tests/unit/`.

`npm run lint` is not part of this check: the repository has no ESLint configuration yet (see the recorded exception in `plan.md`).

## Manual checks

Run `npm run dev`, sign in as a student and open `http://127.0.0.1:3000/opportunities`. Record the results in `docs/evidence/opportunity-discovery-filters/README.md`.

| # | Steps | Expected result | Spec reference |
| --- | --- | --- | --- |
| M1 | Choose a skill and "Remote", then select **Search**. | Only remote opportunities listing that skill appear. The count matches the list. Two active-filter links appear with "Reset all". | US1 scenarios 1–3, US2 scenario 1, SC-001 |
| M2 | Remove the skill filter with its × link. | The mode filter stays applied and only the skill filter is gone. | US2 scenario 2, SC-004 |
| M3 | Select **Reset all**. | No active filters. The full open list appears. | US2 scenarios 3–4 |
| M4 | Apply filters, then reload the page and open the same URL in a new tab. | The same filters and results appear. | US2 scenario 5 |
| M5 | Apply filters that match nothing. | "Nothing matches" message with a reset link. Count shows 0 opportunities. | US3 scenario 1 |
| M6 | Load-failure state. | Not reproducible by hand without changing code: if Supabase is unreachable, `middleware.ts` cannot confirm the session and redirects to `/login` before the list loads. The failed state (error message, **Try again** link that keeps the filters, no count and no "Nothing matches") is covered by the `discoveryView` and `discoveryHref` unit tests instead. Record "covered by unit tests" in the evidence file. | US3 scenarios 2–3, SC-003 |
| M7 | Open `/opportunities?mode=online&q=%20`. | The page loads with no active filters and the full list. | Edge cases, FR-009 |

## Visibility (SC-005)

This feature does not change which opportunities a student may see. That is enforced by the RLS policy `vf_opportunities_select` in `database/migrations/202609280001_voluforge_native.sql` and by the `status = 'published'` and `ends_at` checks in `opportunities()` in `lib/data.ts`. The unit tests prove the new filters only ever return items from the list they were given, so they cannot add a hidden opportunity.
