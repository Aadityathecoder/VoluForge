# Contract: `/opportunities` query string

The student opportunity list is a signed-in website page (`GET /opportunities`). Its only interface is the query string, which students can bookmark and share. This contract defines the accepted parameters and the links the page produces.

## Accepted parameters

| Parameter | Accepted values | Invalid or missing value |
| --- | --- | --- |
| `q` | Any text. Trimmed and cut to 100 characters. | Blank means no keyword filter. |
| `cause` | Any text up to 200 characters after trimming. Matched case-insensitively against an opportunity's cause. | Blank or longer means no cause filter. |
| `skill` | Any text up to 200 characters after trimming. Matched case-insensitively against one of an opportunity's skills. | Blank or longer means no skill filter. |
| `mode` | `remote` or `in-person` (exact, lower case). | Any other value means all modes. |

- When a parameter is repeated (`?skill=a&skill=b`), only the first value is used.
- Unknown parameters are ignored.
- The page never returns an error status for bad filter values. It applies the fallbacks above.
- Access is unchanged: visitors who are not signed in are sent to `/login?next=...` by `middleware.ts`, and non-student accounts are sent to their own home page by `requireViewer('student')`.

## Produced links

All produced links are same-site relative paths that start with `/opportunities`. They never contain another host.

- **Canonical order**: `q`, `cause`, `skill`, `mode`. Empty filters are left out. With no active filters the link is exactly `/opportunities`.
- **Remove link** for one active filter: the canonical link built from all other active filters.
- **Reset all**: `/opportunities`.
- **Try again** (load failure only): the canonical link for the current filters.
- Values are encoded with `URLSearchParams`, so spaces become `+` and special characters are percent-encoded.

## Examples

| Request | Applied filters | Notes |
| --- | --- | --- |
| `/opportunities` | none | Full open list |
| `/opportunities?skill=Tutoring&mode=remote` | skill = Tutoring, mode = remote | Remove skill → `/opportunities?mode=remote` |
| `/opportunities?q=%20%20&mode=online` | none | Blank keyword and unknown mode are ignored |
| `/opportunities?cause=Food+security&cause=Education` | cause = Food security | First value wins |

## Page states

| State | Shown |
| --- | --- |
| Loaded, results | Filter form, active-filter links (if any), "Reset all" (if any active), result count, list |
| Loaded, no results | Filter form, active-filter links (if any), result count of 0, "Nothing matches" message with a reset link |
| Load failed | Filter form, active-filter links (if any), generic error message with a "Try again" link. No result count, no list and no "Nothing matches" message |
