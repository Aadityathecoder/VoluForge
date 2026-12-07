---

description: "Ordered task list for Opportunity Discovery Filters"
---

# Tasks: Opportunity Discovery Filters

**Input**: Design documents from `specs/001-opportunity-discovery-filters/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/discovery-query.md, quickstart.md

**Tests**: Required. Constitution Principle III requires unit tests for website helpers, and the constitution's workflow says test tasks come before implementation tasks. Each test task is written first and must fail before the matching implementation task.

**Organization**: Tasks are grouped by user story so each story can be implemented and checked on its own.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on unfinished tasks)
- **[Story]**: The user story the task belongs to (US1, US2, US3)
- Every task names the exact file it changes

## Path Conventions

Single Next.js project at the repository root: pages in `app/`, helpers in `lib/`, website unit tests in `tests/unit/`.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Make website unit tests runnable and type-checked without adding a dependency (research.md §7).

- [X] T001 [P] Add a `"test": "node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --test tests/unit/*.test.ts"` script to `package.json` (research.md §7)
- [X] T002 [P] Turn on `"allowImportingTsExtensions": true` and add `"tests/unit/**/*.ts"` to `include` in `tsconfig.json`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Query-string parsing and link building, which every user story uses (contracts/discovery-query.md).

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T003 Write failing unit tests for `parseDiscoveryFilters` in `tests/unit/opportunityFilters.test.ts`: missing values, blank and space-only values, array values (first wins), keyword cut to 100 characters, cause or skill over 200 characters ignored, and `mode` accepting only `remote` and `in-person`
- [X] T004 Write failing unit tests for `discoveryHref` in `tests/unit/opportunityFilters.test.ts`: no filters gives exactly `/opportunities`, canonical order `q`, `cause`, `skill`, `mode`, empty filters left out, values encoded, and every result starts with `/opportunities`
- [X] T005 Create `lib/opportunityFilters.ts` with the `DiscoveryFilters` type and `parseDiscoveryFilters`, enforcing data-model.md `DiscoveryFilters.q`, `DiscoveryFilters.cause`, `DiscoveryFilters.skill` and `DiscoveryFilters.mode`
- [X] T006 Add `discoveryHref` to `lib/opportunityFilters.ts`, following the "Produced links" rules in contracts/discovery-query.md
- [X] T007 Run `npm test` and confirm the T003 and T004 tests now pass

**Checkpoint**: Filters can be read from and written to the query string safely.

---

## Phase 3: User Story 1 - Narrow opportunities by skill and participation mode (Priority: P1) 🎯 MVP

**Goal**: Students can combine keyword, cause, skill and mode filters and see only matching open opportunities.

**Independent Test**: With a fixed list of opportunities, each filter alone, each pair and all four together return exactly the expected set (SC-002).

### Tests for User Story 1 ⚠️

> Write these tests first and confirm they fail before implementation.

- [X] T008 [US1] Write failing unit tests for `filterOpportunities` in `tests/unit/opportunityFilters.test.ts`: each filter alone, every pair of filter kinds, all four together, case-insensitive keyword, keyword matching skills and cause, whole-value skill and cause matching, opportunities with no skills, input order kept, and every result being an item of the input list so filters can never add an opportunity the student could not already see (FR-013, SC-005)
- [X] T009 [US1] Write failing unit tests for `filterChoices` in `tests/unit/opportunityFilters.test.ts`: case-insensitive duplicates removed, alphabetical order, and the current cause or skill added when no row lists it

### Implementation for User Story 1

- [X] T010 [US1] Add `filterOpportunities` to `lib/opportunityFilters.ts`, applying the matching rules in data-model.md to `Opportunity.title`, `Opportunity.organization`, `Opportunity.description`, `Opportunity.location`, `Opportunity.category`, `Opportunity.skills` and `Opportunity.remote`
- [X] T011 [US1] Add `filterChoices` to `lib/opportunityFilters.ts`, building cause choices from data-model.md `Opportunity.category` and skill choices from `Opportunity.skills`
- [X] T012 [US1] Update `app/(app)/opportunities/page.tsx`: type `searchParams` as `Record<string, string | string[] | undefined>`, parse it with `parseDiscoveryFilters`, fill the cause `<select>` and a new labeled skill `<select>` from `filterChoices`, add a labeled mode `<select>` (All, Remote, In person) to the `GET` form, set the keyword input's `maxLength` to 100, and list `filterOpportunities` results with a count taken from the length of that same list (FR-014)

**Checkpoint**: User Story 1 works on its own: the four filters combine and the count matches the list.

---

## Phase 4: User Story 2 - See and clear active filters (Priority: P2)

**Goal**: Students see every active filter, can remove one with one action and can reset all.

**Independent Test**: With several filters active, each appears as a labeled link, removing one keeps the rest, and "Reset all" clears them (SC-004).

### Tests for User Story 2 ⚠️

- [X] T013 [US2] Write failing unit tests for `activeFilters` in `tests/unit/opportunityFilters.test.ts`: no active filters gives an empty list, labels and display values (mode shown as "Remote" or "In person"), and each `removeHref` keeps every other active filter

### Implementation for User Story 2

- [X] T014 [US2] Add `activeFilters` to `lib/opportunityFilters.ts`, returning data-model.md `ActiveFilter.key`, `ActiveFilter.label`, `ActiveFilter.value` and `ActiveFilter.removeHref`
- [X] T015 [US2] Update `app/(app)/opportunities/page.tsx` to render the active filters as links with an accessible name such as "Remove Skill filter: Tutoring", plus a "Reset all" link to `/opportunities` shown only when at least one filter is active

**Checkpoint**: User Stories 1 and 2 both work on their own.

---

## Phase 5: User Story 3 - Honest empty and error states (Priority: P3)

**Goal**: An empty result explains how to broaden the search, and a load failure shows an error with a retry that keeps the filters.

**Independent Test**: A failed load gives the failed state with no list or count, and the retry link equals the current filtered link. Filters that match nothing give the empty state (SC-003).

### Tests for User Story 3 ⚠️

- [X] T016 [US3] Write failing unit tests for `discoveryView` in `tests/unit/opportunityFilters.test.ts`: a failed load returns the `failed` state even when rows are present, no match returns `empty`, and matches return `results` with the filtered list

### Implementation for User Story 3

- [X] T017 [US3] Add `discoveryView` to `lib/opportunityFilters.ts`, returning the states in data-model.md `DiscoveryView`
- [X] T018 [US3] Update `app/(app)/opportunities/page.tsx` to use `discoveryView`: in the `failed` state show a generic error `Notice` and a "Try again" link to `discoveryHref(filters)` with no count and no "Nothing matches" message; in the `empty` state show the "Nothing matches" message with a reset link

**Checkpoint**: All three user stories work on their own.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Documentation, verification and constitution review.

- [X] T019 [P] Update F04 in `docs/features.md` with the website implementation status and the recorded Expo app gap
- [X] T020 [P] Document `npm test` and its Node.js 22.18 or later requirement in `README.md`
- [X] T021 Run `npm test` and `npm run build` and confirm both pass (`npm run lint` is a recorded exception in plan.md)
- [ ] T022 Run the manual checks M1–M7 from quickstart.md and record the results in `docs/evidence/opportunity-discovery-filters/README.md` (not run yet: no student sign-in was available on 2026-12-06; see the evidence file)
- [X] T023 Review the full diff against the constitution, especially Principle IV (no new data, generic errors, same-site links only), and confirm the Expo app gap is recorded in `specs/001-opportunity-discovery-filters/spec.md`
- [X] T024 Write the pull request description in `specs/001-opportunity-discovery-filters/pr-description.md`: what changed, why, how it was tested, and the recorded `npm run lint` exception with its follow-up issue (constitution Governance, Compliance)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies.
- **Foundational (Phase 2)**: Depends on Setup. Blocks every user story.
- **User Stories (Phases 3–5)**: Depend on Foundational. Run in priority order (P1 → P2 → P3) because they all edit `lib/opportunityFilters.ts`, `tests/unit/opportunityFilters.test.ts` and `page.tsx`.
- **Polish (Phase 6)**: Depends on all user stories. T019 and T020 can start once the behavior is final.

### User Story Dependencies

- **US1 (P1)**: Needs only Phase 2.
- **US2 (P2)**: Needs Phase 2 (`discoveryHref`). Its page task (T015) builds on the form added in T012.
- **US3 (P3)**: Needs Phase 2 and `filterOpportunities` (T010). Its page task (T018) replaces the list rendering added in T012.

### Within Each User Story

- Tests are written and fail before the implementation task.
- Helper functions come before the page changes that use them.
- Each story is finished and checked before the next one starts.

### Parallel Opportunities

- T001 and T002 change different files and can run together.
- T019 and T020 change different files and can run together.
- Tasks inside a story share files, so they run in order.

---

## Parallel Example: Setup and documentation

```bash
# Phase 1, together:
Task: "T001 Add a test script to package.json"
Task: "T002 Update tsconfig.json for tests/unit"

# Phase 6, together:
Task: "T019 Update F04 in docs/features.md"
Task: "T020 Document npm test in README.md"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Finish Phase 1 and Phase 2.
2. Finish Phase 3 (US1).
3. Stop and check: `npm test` passes and the four filters combine on the page.

### Incremental Delivery

1. Setup and Foundational → filters are read and written safely.
2. US1 → students can narrow the list (MVP).
3. US2 → students can see and clear filters.
4. US3 → empty and error states are honest.
5. Polish → docs, evidence and constitution review.

---

## Notes

- Commit after each logical group, with imperative messages (Principle VII).
- No database migration, API route or Expo change is part of this feature.
- Do not mark a manual check as passed without recorded evidence.
