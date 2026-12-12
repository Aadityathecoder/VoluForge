# Data Model: Opportunity Discovery Filters

No database tables, columns, policies or functions change. This feature reads existing data and adds two in-memory types.

## Opportunity (existing, read-only)

Loaded by `opportunities()` in `lib/data.ts` and typed as `Opportunity`. Only the fields used for filtering are listed.

| Field | Type | Source | Used for |
| --- | --- | --- | --- |
| `title` | string | `vf_opportunities.title` | Keyword |
| `organization` | string | `vf_organizations.name` (falls back to "Community organization") | Keyword |
| `description` | string | `vf_opportunities.description` | Keyword |
| `location` | string | `vf_opportunities.location` | Keyword |
| `category` | string, NOT NULL, 1–80 characters | `vf_opportunities.category` | Cause filter, keyword |
| `skills` | string[], NOT NULL, at most 30 | `vf_opportunities.skills` | Skill filter, keyword |
| `remote` | boolean | `vf_opportunities.remote` | Mode filter |
| `starts_at` | timestamp | `vf_opportunities.starts_at` | Order (unchanged) |

Visibility (unchanged): RLS policy `vf_opportunities_select` plus the query in `opportunities()` keep only `published` opportunities from verified organizations whose `ends_at` is in the future.

## DiscoveryFilters (new, in memory)

The student's current choices, parsed from the query string. Never stored.

| Field | Type | Empty value | Validation (from FR-009) |
| --- | --- | --- | --- |
| `q` | string | `''` | First value only. Trimmed. Blank becomes `''`. Longer than 100 characters is cut to 100. |
| `cause` | string | `''` | First value only. Trimmed. Blank or longer than 200 characters becomes `''`. |
| `skill` | string | `''` | First value only. Trimmed. Blank or longer than 200 characters becomes `''`. |
| `mode` | `'' \| 'remote' \| 'in-person'` | `''` | First value only. Any other value becomes `''` (all modes). |

A filter is **active** when its value is not empty.

## ActiveFilter (new, in memory)

One entry per active filter, used to render the remove links.

| Field | Type | Meaning |
| --- | --- | --- |
| `key` | `'q' \| 'cause' \| 'skill' \| 'mode'` | Which filter |
| `label` | string | Display name: "Keyword", "Cause", "Skill" or "Mode" |
| `value` | string | Display value. For mode: "Remote" or "In person" |
| `removeHref` | string | Same-site link to `/opportunities` with every other active filter kept and this one removed |

## Filter choices (new, in memory)

Returned by `filterChoices` for the form.

| Field | Meaning |
| --- | --- |
| `causes` | Distinct causes from the loaded rows plus the current `DiscoveryFilters.cause`, sorted |
| `skills` | Distinct skills from the loaded rows plus the current `DiscoveryFilters.skill`, sorted |
| `selected.cause`, `selected.skill` | The option that matches the current choice ignoring case, so the form shows it as selected. Empty when no filter is set |

## DiscoveryView (new, in memory)

The page state computed from the load result and the filters, so the page only renders it.

| State | When | Carries |
| --- | --- | --- |
| `failed` | `opportunities()` returned an error | Nothing else. The page shows the error and a "Try again" link. |
| `empty` | Loaded, and no opportunity matches the active filters | An empty `list` |
| `results` | Loaded, and at least one opportunity matches | The matching `list`, in the original order |

## Matching rules

An opportunity is listed when **every** active filter matches:

- `q`: the lower-cased keyword is a substring of the lower-cased text made of title, organization, description, location, category and skills.
- `cause`: `category`, trimmed and lower-cased, equals the cause, trimmed and lower-cased.
- `skill`: at least one entry of `skills`, trimmed and lower-cased, equals the skill, trimmed and lower-cased.
- `mode`: `remote` requires `remote === true`. `in-person` requires `remote === false`.

The order of the input list is kept.

## State transitions

None. Filters are stateless query values, and no workflow status is read or changed.
