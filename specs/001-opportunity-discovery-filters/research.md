# Research: Opportunity Discovery Filters

All Technical Context items were known from the repository, so there were no open questions to resolve. This file records the design decisions and the alternatives considered.

## 1. Where filtering happens

- **Decision**: Filter on the server, inside the Server Component, over the rows that `opportunities()` in `lib/data.ts` already loads.
- **Rationale**: The page already loads every open opportunity the student may see and filters keyword and cause in memory. The pilot has tens of listings, and the cause and skill choices must come from the full open list (FR-005), which needs the full list anyway. This keeps visibility rules in one place (RLS plus the existing query) and adds no database round trips.
- **Alternatives considered**: Filtering in the database query with `ilike` and array operators. Rejected for now because the choice lists still need the unfiltered rows, and it would split the rules between SQL and TypeScript. It can be revisited if the list grows enough to need paging.

## 2. Where the filter rules live

- **Decision**: A new pure module, `lib/opportunityFilters.ts`, with no runtime imports (only `import type` of `Opportunity` from `lib/data.ts`).
- **Rationale**: Principle I keeps rules out of visual components. A pure module can be unit-tested without Next.js, cookies or Supabase (Principle III), and it can later be shared or copied by the Expo app.
- **Alternatives considered**: Keeping the logic inline in `page.tsx`, as it is today. Rejected because it cannot be unit-tested and mixes rules with markup.

## 3. How filters are kept between visits

- **Decision**: The query string (`?q=&cause=&skill=&mode=`) is the only state. The form uses `method="get"`, and the remove and reset controls are plain links.
- **Rationale**: This meets FR-008 (reload, bookmark and share) with no client JavaScript and no stored data about minors (Principle IV). The "Try again" link is the same URL, so filters survive a retry (FR-011).
- **Alternatives considered**: Client state with `useState`, which would need a client component and would lose filters on reload. Saving filters to the profile, which would store data the feature does not need.

## 4. Validating query values

- **Decision**: Treat every query value as untrusted input. Accept `string | string[] | undefined`, take the first value of an array, trim it, ignore blanks, cut keywords to 100 characters, ignore cause or skill values over 200 characters and accept only `remote` or `in-person` as modes.
- **Rationale**: Principle II requires checking external input at the boundary, and Next.js passes repeated parameters as arrays. The limits match the spec's edge cases. Cutting a long keyword keeps the search usable, while an over-long cause or skill cannot match any real value (the database limits `category` to 80 characters), so ignoring it is safe.
- **Alternatives considered**: Showing an error for bad values. Rejected because these values only come from hand-edited URLs and a friendly fallback is more useful than an error page.

## 5. Matching rules

- **Decision**: Keyword: case-insensitive substring match over title, organization, description, location, cause and skills. Cause and skill: case-insensitive, trimmed, whole-value equality. Mode: `remote` keeps `remote === true`, `in-person` keeps `remote === false`. All active filters must match (logical AND). The existing order (by `starts_at`) is kept.
- **Rationale**: Matches the spec's FR-002 to FR-004 and FR-012, and matches what the Expo app's keyword search already looks at (it includes skills).
- **Alternatives considered**: Partial matching for skills ("Tutor" matching "Tutoring"). Rejected because the skill choice comes from a list of exact values. Partial matching is still available through the keyword.

## 6. Choice lists

- **Decision**: Build cause and skill choices from the loaded rows, remove case-insensitive duplicates (keeping the first spelling seen), sort them with `localeCompare`, and add the student's current choice if it is missing.
- **Rationale**: FR-005 and the clarification about stale values. Without adding the current value, a `<select>` would silently show "All skills" while the filter is still applied.
- **Added during implementation**: `filterChoices` also returns `selected`, the option that matches the current choice ignoring case. A shared link such as `?skill=tutoring` filters correctly, but the option is spelled "Tutoring", so without this the `<select>` would again show "All skills".

## 7. Unit test runner

- **Decision**: Node's built-in `node:test` and `node:assert/strict`, running `.ts` files directly through Node's native type stripping (Node.js 22.18 or later). Add `"test": "node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --test tests/unit/*.test.ts"` to `package.json`. The flag hides only the notice Node prints when it detects that a `.ts` file is an ES module in a package without `"type": "module"`. Setting that type for the whole website would change how `next.config.js` and `postcss.config.js` load, so it is out of scope.
- **Rationale**: The constitution requires unit tests for website helpers and asks that new dependencies be avoided when the platform already covers the need (Principle V). Node already ships a test runner and TypeScript type stripping. The approach was tested locally on Node 24.22.
- **Alternatives considered**: Vitest or Jest (new dev dependencies and configuration). `tsx`, which `mobile/` uses (a new website dev dependency that Node now makes unnecessary).
- **Type checking the tests**: Add `tests/unit/**/*.ts` to `tsconfig.json` `include` and turn on `allowImportingTsExtensions` (allowed because `noEmit` is already `true`). The test file must import `../../lib/opportunityFilters.ts` with its extension for Node, and this option lets `next build` type-check that import too.

## 8. Error state

- **Decision**: When `opportunities()` returns an `error`, show a generic error `Notice` ("We couldn't load opportunities right now.") with a "Try again" link to the current filtered URL, keep the filter form and active-filter links, and hide the result count and "Nothing matches" message.
- **Rationale**: FR-011 and Principle IV's generic error rule. Today the page ignores `error` and shows "Nothing matches that search", which is the misleading behavior this feature fixes.
