import type { Opportunity } from './data'

export type Mode = 'remote' | 'in-person'
export type DiscoveryFilters = { q: string; cause: string; skill: string; mode: Mode | '' }
export type QueryParams = Record<string, string | string[] | undefined>
/** The opportunity fields that discovery reads. */
export type Searchable = Pick<Opportunity, 'title' | 'organization' | 'description' | 'location' | 'category' | 'skills' | 'remote'>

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

export type ActiveFilter = { key: keyof DiscoveryFilters; label: string; value: string; removeHref: string }

const LABELS: Record<keyof DiscoveryFilters, string> = { q: 'Keyword', cause: 'Cause', skill: 'Skill', mode: 'Mode' }
const MODE_LABELS: Record<Mode, string> = { remote: 'Remote', 'in-person': 'In person' }

/** One entry per active filter, each with a link that keeps every other filter. */
export function activeFilters(filters: DiscoveryFilters): ActiveFilter[] {
  return ORDER.filter(key => filters[key]).map(key => ({
    key,
    label: LABELS[key],
    value: key === 'mode' && filters.mode ? MODE_LABELS[filters.mode] : filters[key],
    removeHref: discoveryHref({ ...filters, [key]: '' }),
  }))
}

/** Comparison form for causes and skills: case and surrounding spaces do not matter. */
const norm = (value: string) => value.trim().toLowerCase()

/**
 * Keeps the opportunities that match every active filter, in their original order.
 * It only removes items, so it can never show an opportunity that RLS and opportunities() did not already allow.
 */
export function filterOpportunities<T extends Searchable>(rows: T[], filters: DiscoveryFilters): T[] {
  const needle = filters.q.toLowerCase(), cause = norm(filters.cause), skill = norm(filters.skill)
  return rows.filter(o =>
    (!needle || [o.title, o.organization, o.description, o.location, o.category, ...o.skills].join('\n').toLowerCase().includes(needle))
    && (!cause || norm(o.category) === cause)
    && (!skill || o.skills.some(s => norm(s) === skill))
    && (!filters.mode || o.remote === (filters.mode === 'remote')))
}

export type DiscoveryView<T> = { state: 'failed' } | { state: 'empty' | 'results'; list: T[] }

/**
 * Decides what the list page shows. A failed load must never look like "nothing matches",
 * which would tell a student there is no service for them when the problem is temporary.
 */
export function discoveryView<T extends Searchable>(rows: T[], failed: boolean, filters: DiscoveryFilters): DiscoveryView<T> {
  if (failed) return { state: 'failed' }
  const list = filterOpportunities(rows, filters)
  return { state: list.length ? 'results' : 'empty', list }
}

function uniqueSorted(values: string[]): string[] {
  const seen = new Map<string, string>()
  for (const value of values) if (value.trim() && !seen.has(norm(value))) seen.set(norm(value), value.trim())
  return [...seen.values()].sort((a, b) => a.localeCompare(b, 'en'))
}

/**
 * Cause and skill options for the filter form. The current choice is always offered, so a filter that no open
 * opportunity lists today stays visible instead of the select silently falling back to "All".
 */
export function filterChoices(rows: Searchable[], filters: DiscoveryFilters) {
  // The current choice goes last so a listed spelling ("Tutoring") wins over a typed one ("tutoring").
  const causes = uniqueSorted([...rows.map(o => o.category), filters.cause])
  const skills = uniqueSorted([...rows.flatMap(o => o.skills), filters.skill])
  const pick = (options: string[], value: string) => options.find(option => norm(option) === norm(value)) ?? ''
  return { causes, skills, selected: { cause: pick(causes, filters.cause), skill: pick(skills, filters.skill) } }
}
