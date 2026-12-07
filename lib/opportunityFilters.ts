export type Mode = 'remote' | 'in-person'
export type DiscoveryFilters = { q: string; cause: string; skill: string; mode: Mode | '' }
export type QueryParams = Record<string, string | string[] | undefined>

const KEYWORD_MAX = 100
const VALUE_MAX = 200
const ORDER = ['q', 'cause', 'skill', 'mode'] as const

// Query values are untrusted: anyone can edit the URL, and Next.js passes a repeated key as an array.
function first(value: string | string[] | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value
  return typeof raw === 'string' ? raw.trim() : ''
}

const isMode = (value: string): value is Mode => value === 'remote' || value === 'in-person'

/** Reads the discovery filters from the /opportunities query string, dropping anything invalid. */
export function parseDiscoveryFilters(params: QueryParams): DiscoveryFilters {
  const cause = first(params.cause), skill = first(params.skill), mode = first(params.mode)
  return {
    q: first(params.q).slice(0, KEYWORD_MAX).trim(),
    // No real cause or skill is this long (the database caps a cause at 80 characters), so it cannot match.
    cause: cause.length <= VALUE_MAX ? cause : '',
    skill: skill.length <= VALUE_MAX ? skill : '',
    mode: isMode(mode) ? mode : '',
  }
}

/** Same-site link to the list with these filters, in a fixed order so equal filters give equal links. */
export function discoveryHref(filters: DiscoveryFilters): string {
  const query = new URLSearchParams()
  for (const key of ORDER) if (filters[key]) query.set(key, filters[key])
  const search = query.toString()
  return search ? `/opportunities?${search}` : '/opportunities'
}
