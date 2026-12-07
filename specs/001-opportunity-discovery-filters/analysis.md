# Specification Analysis Report

Output of `/speckit-analyze` on 2026-12-06 across `spec.md`, `plan.md`, `tasks.md`, `data-model.md` and the constitution (v1.0.0). The analysis itself is read-only. The "Resolution" column records the manual edits made afterwards, before the tasks were committed.

## Findings

| ID | Category | Severity | Location(s) | Summary | Resolution |
|----|----------|----------|-------------|---------|------------|
| C1 | Coverage | MEDIUM | spec.md FR-013, SC-005; tasks.md T008 | No task proved that the new filters cannot widen what a student may see. | T008 now also tests that every result is an item of the input list. quickstart.md cites where visibility is enforced (RLS policy `vf_opportunities_select` and `opportunities()`). |
| U1 | Underspecification | MEDIUM | spec.md FR-005; tasks.md T012 | T012 did not say that the cause and skill choices on the page come from `filterChoices`, so FR-005 had no page task. | T012 now fills both selects from `filterChoices`. |
| D1 | Constitution | MEDIUM | plan.md Constitution Check (Principle II exception); tasks.md | The Governance section requires every exception to be written in the PR with a follow-up issue. No task covered this. | Added T024 to write the PR description with the `npm run lint` exception and its follow-up issue. |
| L1 | Coverage | LOW | spec.md FR-014; tasks.md T012 | The count rule had no explicit task wording. | T012 now takes the count from the length of the same list. Checked by manual check M1. |

No CRITICAL or HIGH findings. No duplicated requirements, no vague adjectives without a measure, and no placeholders left.

## Coverage Summary

| Requirement Key | Has Task? | Task IDs | Notes |
|-----------------|-----------|----------|-------|
| FR-001 four filters | Yes | T005, T010, T012 | |
| FR-002 filters combine | Yes | T008, T010 | |
| FR-003 keyword fields | Yes | T008, T010 | |
| FR-004 cause and skill matching | Yes | T008, T010 | |
| FR-005 choice lists | Yes | T009, T011, T012 | After U1 |
| FR-006 active filters and remove | Yes | T013, T014, T015 | |
| FR-007 Reset all | Yes | T015 | Manual M3 |
| FR-008 filters in the address | Yes | T004, T006, T012 | Manual M4 |
| FR-009 input validation | Yes | T003, T005 | Manual M7 |
| FR-010 empty state | Yes | T016, T017, T018 | Manual M5 |
| FR-011 error state and retry | Yes | T016, T017, T018 | Unit tests (M6 not reproducible by hand) |
| FR-012 deterministic order, no AI claim | Yes | T008, T010, T023 | |
| FR-013 visibility unchanged | Yes | T008, T023 | After C1 |
| FR-014 count equals list | Yes | T012 | After L1, manual M1 |
| SC-001 three actions | Yes | T022 | Manual M1 |
| SC-002 filter matrix | Yes | T008 | |
| SC-003 honest error | Yes | T016, T018 | |
| SC-004 one-action remove and reset | Yes | T015, T022 | Manual M2, M3 |
| SC-005 hidden items stay hidden | Yes | T008, T023 | After C1 |

## Constrained-Field Coverage

| Field (`Entity.field`) | Canonical Location | Implementing Task IDs | Notes |
|------------------------|--------------------|-----------------------|-------|
| `DiscoveryFilters.q` | data-model.md, DiscoveryFilters | T005 | |
| `DiscoveryFilters.cause` | data-model.md, DiscoveryFilters | T005 | |
| `DiscoveryFilters.skill` | data-model.md, DiscoveryFilters | T005 | |
| `DiscoveryFilters.mode` | data-model.md, DiscoveryFilters | T005 | |
| `ActiveFilter.key`, `.label`, `.value`, `.removeHref` | data-model.md, ActiveFilter | T014 | |
| `DiscoveryView` states | data-model.md, DiscoveryView | T017 | |
| `Opportunity.title`, `.organization`, `.description`, `.location`, `.category`, `.skills`, `.remote` | data-model.md, Opportunity | T010, T011 | Read-only existing fields |

## Constitution Alignment

No conflicts. The only exception, `npm run lint`, predates this feature. It is recorded in plan.md (Constitution Check and Complexity Tracking) and is now covered by T024.

## Unmapped Tasks

None. T001 and T002 (setup), T019 and T020 (docs) and T021 to T024 (verification and review) support every story.

## Metrics

- Total requirements: 14 functional requirements and 5 success criteria
- Total tasks: 24
- Coverage: 100% (19 of 19 with at least one task)
- Ambiguity count: 0
- Duplication count: 0
- Critical issues: 0

## Next Actions

No CRITICAL issues, so implementation can start.
