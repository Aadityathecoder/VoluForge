# Feature Specification: Opportunity Discovery Filters

**Feature Branch**: `feat/opportunity-discovery-filters`

**Created**: 2026-12-06

**Status**: Draft

**Input**: User description: "Students on the VoluForge website can only search opportunities by keyword and cause right now, and if the list fails to load they are told that nothing matches their search, which is not true. This change finishes MVP feature F04 on the website: students can also filter by skill and by remote or in-person mode, see which filters are on, remove any one filter or reset them all, and get a clear error with a retry that keeps their filters when loading fails. It matters because students need to find service they can actually do, and a misleading empty list makes them think there is nothing for them."

## MVP Scope *(required by constitution Principle VI)*

- **In MVP scope**: This feature completes **F04 — Opportunity discovery** as defined in `docs/mvp.md` and `docs/features.md` for the website's student opportunity list.
- **Out of MVP scope and not part of this feature**: AI matching or recommendation rankings, map or radius search, saved searches, and notifications about new matches. These are listed as MVP exclusions in `docs/mvp.md`.
- **Not changed by this feature**: who can see which opportunities, the opportunity detail page, and applying to an opportunity (F05).

## Clarifications

### Session 2026-12-06

- Q: Can a student pick more than one skill or cause at a time? → A: No. One cause and one skill at a time for the MVP. Filters of different kinds combine, so a student can still narrow by cause, skill, mode and keyword together.
- Q: Should the keyword search also look at an opportunity's cause and skills, not only its title, organization, description and place? → A: Yes. A student who types a skill name should find opportunities that list it.
- Q: Does this change also update the Expo mobile app? → A: No. The Expo app keeps its own discovery screen (keyword, cause and a "Remote only" switch). This feature covers the website only. The gap is recorded under Assumptions as required by constitution Principle I.
- Q: What should a student see when the filters they chose are no longer offered, such as a skill that no open opportunity lists today? → A: The filter stays on and is shown as active, the list is empty, and the empty state tells the student how to broaden the search. The filter is never silently dropped.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Narrow opportunities by skill and participation mode (Priority: P1)

A signed-in student opens the opportunity list on the website and wants to see only opportunities that fit what they can do. Besides typing a keyword and choosing a cause, the student chooses one skill (for example "Tutoring") and whether they want remote, in-person or all opportunities. The list then shows only the open opportunities that meet every chosen filter.

**Why this priority**: This is the core of F04. Without skill and mode filters, a student has to read every listing to find work they can actually take on, which is the problem VoluForge exists to solve.

**Independent Test**: Load a set of open opportunities with different causes, skills and modes, apply each filter alone and in combination, and confirm that the list contains exactly the opportunities that match all chosen filters.

**Acceptance Scenarios**:

1. **Given** open opportunities where some list the skill "Tutoring" and some do not, **When** the student chooses the skill "Tutoring", **Then** only opportunities that list "Tutoring" are shown.
2. **Given** open remote and in-person opportunities, **When** the student chooses "Remote", **Then** only remote opportunities are shown; **When** the student chooses "In person", **Then** only in-person opportunities are shown.
3. **Given** the student chose a cause, a skill, a mode and a keyword, **When** the list is shown, **Then** every listed opportunity matches all four, and the count above the list equals the number of listed opportunities.
4. **Given** the student types a keyword that appears only in an opportunity's skills or cause, **When** the student searches, **Then** that opportunity is shown.
5. **Given** the student types a keyword in a different letter case than the listing (for example "TUTOR"), **When** the student searches, **Then** matching opportunities are still shown.

---

### User Story 2 - See and clear active filters (Priority: P2)

After filtering, the student can see which filters are on. Each active filter is shown as a labeled item that the student can remove with one action, which keeps the other filters. A "Reset all" action removes every filter at once and shows the full list again.

**Why this priority**: F04 requires that the app shows which filters are active and that each one can be cleared individually or all together. Without this, students lose track of why results are missing.

**Independent Test**: Apply several filters, confirm each one is listed as active, remove one and confirm the others stay applied, then reset all and confirm the full list returns.

**Acceptance Scenarios**:

1. **Given** the student applied a keyword, a cause, a skill and a mode, **When** the list is shown, **Then** four active-filter items are shown, each naming the filter and its value.
2. **Given** four active filters, **When** the student removes the skill filter, **Then** the list is filtered by the other three and the skill filter is no longer shown as active.
3. **Given** any active filters, **When** the student chooses "Reset all", **Then** no filters are active and every open opportunity is listed.
4. **Given** no filters are active, **When** the list is shown, **Then** no active-filter items and no "Reset all" action are shown.
5. **Given** a filtered list, **When** the student reloads the page, bookmarks it or shares its address, **Then** the same filters are applied when the page is opened again.

---

### User Story 3 - Honest empty and error states (Priority: P3)

When no opportunity matches, the student sees a clear message and a way to broaden the search. When the list cannot be loaded at all, the student sees an error message instead of "nothing matches", the chosen filters are kept, and a retry action loads the list again with the same filters.

**Why this priority**: A false "nothing matches" message after a loading failure tells students there is no service available for them when the real problem is temporary. F04 requires that filters are preserved and a retry is offered.

**Independent Test**: Simulate a loading failure with filters applied and confirm that an error and retry action are shown, that the filters are still shown as active, and that no "nothing matches" message appears. Separately, apply filters that match nothing and confirm the empty-state message and reset action.

**Acceptance Scenarios**:

1. **Given** filters that match no open opportunity, **When** the list is shown, **Then** the student sees a message that nothing matches and an action that resets the filters.
2. **Given** the opportunity list fails to load, **When** the page is shown, **Then** the student sees a message that opportunities could not be loaded, no "nothing matches" message and no result count are shown, and a "Try again" action is offered.
3. **Given** the list failed to load while filters were active, **When** the student chooses "Try again", **Then** the page reloads with the same filters applied.

---

### Edge Cases

- A filter value in the page address is not one the page offers (for example a mode other than remote or in-person): the unrecognized mode is ignored and treated as "all modes".
- A keyword made only of spaces is treated as no keyword.
- A keyword longer than 100 characters is shortened to its first 100 characters.
- A cause or skill value longer than 200 characters is ignored.
- A filter appears more than once in the page address: only the first value is used.
- The chosen cause or skill is not listed by any open opportunity today: the filter stays active and selectable, and the empty state is shown (see Clarifications).
- An opportunity has no skills listed: it never matches a skill filter but can still match every other filter.
- Skill and cause matching ignores letter case and surrounding spaces, so "tutoring" matches "Tutoring".
- Filters never widen what a student may see: draft, closed, ended and unverified-organization opportunities stay hidden whatever filters are chosen.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The opportunity list MUST let a student filter by keyword, by one cause, by one skill and by participation mode (all, remote, in person).
- **FR-002**: Filters of different kinds MUST combine so that only opportunities matching every chosen filter are listed.
- **FR-003**: Keyword matching MUST ignore letter case and MUST look at the opportunity's title, organization name, description, location, cause and skills.
- **FR-004**: Cause and skill matching MUST ignore letter case and surrounding spaces and MUST match whole values, not parts of a value.
- **FR-005**: The cause and skill choices offered MUST come from the open opportunities currently listed, sorted alphabetically, and MUST also include the value the student already chose even if no open opportunity lists it.
- **FR-006**: The list MUST show which filters are active, each with its name and value, and MUST let the student remove any single active filter with one action while keeping the others.
- **FR-007**: The list MUST offer a "Reset all" action whenever at least one filter is active.
- **FR-008**: The chosen filters MUST be part of the page address so that reloading, bookmarking or sharing the page keeps them.
- **FR-009**: Filter values received from the page address MUST be checked before use: unrecognized modes ignored, blank keywords ignored, keywords limited to 100 characters, cause or skill values over 200 characters ignored, and only the first value used when one is repeated.
- **FR-010**: When no opportunity matches, the page MUST show a "nothing matches" message with an action to reset the filters.
- **FR-011**: When the opportunity list fails to load, the page MUST show an error message and a "Try again" action that keeps the chosen filters, and MUST NOT show the "nothing matches" message or a result count.
- **FR-012**: Filtering MUST be rule-based and deterministic. The list keeps its existing order (soonest start first) and the page MUST NOT claim any AI compatibility or match score.
- **FR-013**: Filtering MUST NOT change which opportunities a student is allowed to see. Only published, unexpired opportunities from verified organizations remain eligible for the list.
- **FR-014**: The result count MUST equal the number of opportunities listed.

### Key Entities

- **Opportunity**: A published service opportunity offered by a verified organization. Relevant attributes: title, organization name, description, location, cause, list of skills, whether it is remote, start time.
- **Discovery filters**: The student's current choices: keyword, cause, skill and participation mode. They live in the page address only and are not stored in the student's account.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Starting from the unfiltered list, a student can narrow it to remote opportunities that list a chosen skill in 3 or fewer actions.
- **SC-002**: For every case in the filter test matrix (each filter alone, each pair of filter kinds, and all four together), the listed opportunities are exactly the expected set in 100% of cases.
- **SC-003**: In 100% of loading failures the student sees an error message with a retry action and never sees a "nothing matches" message, and the chosen filters are still applied after retrying.
- **SC-004**: Any single active filter can be removed in 1 action and all filters can be removed in 1 action.
- **SC-005**: No draft, closed, ended or unverified-organization opportunity appears in the list under any filter combination.

## Assumptions

- Students are signed in with a student account. The page already sends other visitors to sign in or to their own home page, and that behavior does not change.
- The number of open opportunities shown to one student is small enough (a pilot with tens of listings) that the whole open list can be loaded and then filtered on each visit. Paging is not needed for this feature.
- "Cause" is the opportunity's existing category value. "Skill" is one entry in the opportunity's existing list of skills. No new opportunity data is collected.
- Filter choices are not saved to the student's account. Keeping them in the page address is enough for reloads, bookmarks and sharing, and avoids storing extra data about minors (constitution Principle IV).
- **Client drift (constitution Principle I)**: the Expo app is not changed. It already offers keyword, cause and a "Remote only" switch but no skill filter and no "In person" choice. Bringing the Expo app to the same filter set is a follow-up feature.
- Visibility of opportunities is already enforced by the existing access rules. This feature only narrows the list a student is already allowed to see and does not add or change access rules.
