import { describe, test } from 'node:test'
import assert from 'node:assert/strict'
import {
  activeFilters,
  discoveryHref,
  discoveryView,
  filterChoices,
  filterOpportunities,
  parseDiscoveryFilters,
  type DiscoveryFilters,
  type Searchable,
} from '../../lib/opportunityFilters.ts'

const none: DiscoveryFilters = { q: '', cause: '', skill: '', mode: '' }

type Row = Searchable & { id: string }
const row = (id: string, fields: Omit<Row, 'id'>): Row => ({ id, ...fields })
const rows: Row[] = [
  row('a', { title: 'Reading buddies', organization: 'Eastside Library', description: 'Read picture books with kids.', location: 'Eastside', category: 'Education', skills: ['Tutoring', 'Reading'], remote: false }),
  row('b', { title: 'Online homework help', organization: 'Learn Together', description: 'Help middle schoolers with math over video.', location: '', category: 'Education', skills: ['Tutoring', 'Math'], remote: true }),
  row('c', { title: 'Food pantry shift', organization: 'City Food Bank', description: 'Sort and pack donations.', location: 'Downtown', category: 'Food security', skills: ['Organizing'], remote: false }),
  row('d', { title: 'Design a flyer', organization: 'City Food Bank', description: 'Create a flyer for the winter drive.', location: '', category: 'Food security', skills: ['Graphic design'], remote: true }),
  row('e', { title: 'Park cleanup', organization: 'Green Streets', description: 'Pick up litter in the park.', location: 'Riverside Park', category: 'Environment', skills: [], remote: false }),
]
const ids = (filters: Partial<DiscoveryFilters>) => filterOpportunities(rows, { ...none, ...filters }).map(r => r.id)

describe('parseDiscoveryFilters', () => {
  test('returns no filters when nothing is given', () => {
    assert.deepEqual(parseDiscoveryFilters({}), none)
  })

  test('reads and trims every filter', () => {
    assert.deepEqual(
      parseDiscoveryFilters({ q: '  food bank ', cause: ' Education ', skill: 'Tutoring ', mode: 'remote' }),
      { q: 'food bank', cause: 'Education', skill: 'Tutoring', mode: 'remote' },
    )
  })

  test('ignores blank and space-only values', () => {
    assert.deepEqual(parseDiscoveryFilters({ q: '   ', cause: '', skill: ' ', mode: '' }), none)
  })

  test('uses only the first value of a repeated parameter', () => {
    assert.deepEqual(
      parseDiscoveryFilters({ cause: ['Food security', 'Education'], mode: ['in-person', 'remote'] }),
      { ...none, cause: 'Food security', mode: 'in-person' },
    )
  })

  test('cuts a keyword to 100 characters', () => {
    const filters = parseDiscoveryFilters({ q: 'a'.repeat(150) })
    assert.equal(filters.q, 'a'.repeat(100))
  })

  test('ignores a cause or skill longer than 200 characters', () => {
    assert.deepEqual(parseDiscoveryFilters({ cause: 'c'.repeat(201), skill: 's'.repeat(201) }), none)
    assert.equal(parseDiscoveryFilters({ skill: 's'.repeat(200) }).skill, 's'.repeat(200))
  })

  test('accepts only the remote and in-person modes', () => {
    assert.equal(parseDiscoveryFilters({ mode: 'remote' }).mode, 'remote')
    assert.equal(parseDiscoveryFilters({ mode: 'in-person' }).mode, 'in-person')
    for (const mode of ['online', 'Remote', 'in person', 'all']) assert.equal(parseDiscoveryFilters({ mode }).mode, '')
  })
})

describe('discoveryHref', () => {
  test('is exactly /opportunities with no filters', () => {
    assert.equal(discoveryHref(none), '/opportunities')
  })

  test('lists filters in canonical order and leaves out empty ones', () => {
    assert.equal(
      discoveryHref({ mode: 'remote', skill: 'Tutoring', cause: '', q: 'read' }),
      '/opportunities?q=read&skill=Tutoring&mode=remote',
    )
  })

  test('encodes values', () => {
    assert.equal(discoveryHref({ ...none, cause: 'Food & shelter', q: 'a/b?c' }), '/opportunities?q=a%2Fb%3Fc&cause=Food+%26+shelter')
  })

  test('always produces a same-site path', () => {
    const href = discoveryHref({ ...none, q: '//evil.example/', skill: 'https://evil.example' })
    assert.ok(href.startsWith('/opportunities?'))
    assert.equal(new URL(href, 'https://voluforge.test').origin, 'https://voluforge.test')
  })
})

describe('filterOpportunities', () => {
  test('returns every row, in order, with no filters', () => {
    assert.deepEqual(ids({}), ['a', 'b', 'c', 'd', 'e'])
  })

  test('filters by each kind on its own', () => {
    assert.deepEqual(ids({ skill: 'Tutoring' }), ['a', 'b'])
    assert.deepEqual(ids({ cause: 'Food security' }), ['c', 'd'])
    assert.deepEqual(ids({ mode: 'remote' }), ['b', 'd'])
    assert.deepEqual(ids({ mode: 'in-person' }), ['a', 'c', 'e'])
    assert.deepEqual(ids({ q: 'litter' }), ['e'])
  })

  test('matches the keyword against title, organization, description, location, cause and skills', () => {
    assert.deepEqual(ids({ q: 'pantry' }), ['c'])
    assert.deepEqual(ids({ q: 'learn together' }), ['b'])
    assert.deepEqual(ids({ q: 'downtown' }), ['c'])
    assert.deepEqual(ids({ q: 'environment' }), ['e'])
    assert.deepEqual(ids({ q: 'graphic' }), ['d'])
  })

  test('ignores letter case', () => {
    assert.deepEqual(ids({ q: 'FOOD BANK' }), ['c', 'd'])
    assert.deepEqual(ids({ skill: 'tutoring' }), ['a', 'b'])
    assert.deepEqual(ids({ cause: 'FOOD SECURITY' }), ['c', 'd'])
  })

  test('matches cause and skill as whole values only', () => {
    assert.deepEqual(ids({ skill: 'Tutor' }), [])
    assert.deepEqual(ids({ cause: 'Food' }), [])
  })

  test('never matches a skill filter for an opportunity with no skills', () => {
    assert.deepEqual(ids({ skill: 'Organizing' }), ['c'])
    assert.ok(ids({ mode: 'in-person' }).includes('e'))
  })

  test('combines every pair of filter kinds', () => {
    assert.deepEqual(ids({ cause: 'Education', skill: 'Math' }), ['b'])
    assert.deepEqual(ids({ cause: 'Education', mode: 'remote' }), ['b'])
    assert.deepEqual(ids({ cause: 'Food security', q: 'flyer' }), ['d'])
    assert.deepEqual(ids({ skill: 'Tutoring', mode: 'in-person' }), ['a'])
    assert.deepEqual(ids({ skill: 'Tutoring', q: 'math' }), ['b'])
    assert.deepEqual(ids({ mode: 'remote', q: 'city' }), ['d'])
  })

  test('combines all four filters', () => {
    assert.deepEqual(ids({ q: 'help', cause: 'Education', skill: 'Tutoring', mode: 'remote' }), ['b'])
    assert.deepEqual(ids({ q: 'help', cause: 'Education', skill: 'Tutoring', mode: 'in-person' }), [])
  })

  test('only ever returns items from the list it was given', () => {
    const cases: Partial<DiscoveryFilters>[] = [{}, { q: 'a' }, { mode: 'remote' }, { cause: 'Education', skill: 'Tutoring' }, { q: 'zzz' }]
    for (const filters of cases) {
      const result = filterOpportunities(rows, { ...none, ...filters })
      assert.ok(result.every(r => rows.includes(r)))
      assert.ok(result.length <= rows.length)
    }
  })
})

describe('filterChoices', () => {
  test('lists causes and skills from the rows in alphabetical order', () => {
    assert.deepEqual(filterChoices(rows, none), {
      causes: ['Education', 'Environment', 'Food security'],
      skills: ['Graphic design', 'Math', 'Organizing', 'Reading', 'Tutoring'],
      selected: { cause: '', skill: '' },
    })
  })

  test('removes duplicates that differ only in letter case or spaces, keeping the first spelling', () => {
    const extra = row('f', { title: 'Story time', organization: 'Eastside Library', description: 'Read aloud to toddlers.', location: 'Eastside', category: ' education', skills: ['tutoring', 'Math '], remote: false })
    const { causes, skills } = filterChoices([...rows, extra], none)
    assert.deepEqual(causes, ['Education', 'Environment', 'Food security'])
    assert.deepEqual(skills, ['Graphic design', 'Math', 'Organizing', 'Reading', 'Tutoring'])
  })

  test('keeps the current cause and skill even when no row lists them', () => {
    const { causes, skills } = filterChoices(rows, { ...none, cause: 'Animals', skill: 'Welding' })
    assert.deepEqual(causes, ['Animals', 'Education', 'Environment', 'Food security'])
    assert.deepEqual(skills, ['Graphic design', 'Math', 'Organizing', 'Reading', 'Tutoring', 'Welding'])
  })

  test('does not repeat a current choice that a row already lists, and selects the listed spelling', () => {
    const choices = filterChoices(rows, { ...none, cause: 'food security', skill: 'tutoring' })
    assert.deepEqual(choices.skills, ['Graphic design', 'Math', 'Organizing', 'Reading', 'Tutoring'])
    assert.deepEqual(choices.selected, { cause: 'Food security', skill: 'Tutoring' })
  })

  test('returns empty lists when there are no rows and no choices', () => {
    assert.deepEqual(filterChoices([], none), { causes: [], skills: [], selected: { cause: '', skill: '' } })
  })
})

describe('activeFilters', () => {
  test('is empty when no filter is active', () => {
    assert.deepEqual(activeFilters(none), [])
  })

  test('lists every active filter with its label, value and a link that removes only that filter', () => {
    assert.deepEqual(activeFilters({ q: 'help', cause: 'Education', skill: 'Tutoring', mode: 'remote' }), [
      { key: 'q', label: 'Keyword', value: 'help', removeHref: '/opportunities?cause=Education&skill=Tutoring&mode=remote' },
      { key: 'cause', label: 'Cause', value: 'Education', removeHref: '/opportunities?q=help&skill=Tutoring&mode=remote' },
      { key: 'skill', label: 'Skill', value: 'Tutoring', removeHref: '/opportunities?q=help&cause=Education&mode=remote' },
      { key: 'mode', label: 'Mode', value: 'Remote', removeHref: '/opportunities?q=help&cause=Education&skill=Tutoring' },
    ])
  })

  test('shows the in-person mode in words', () => {
    assert.deepEqual(activeFilters({ ...none, mode: 'in-person' }), [
      { key: 'mode', label: 'Mode', value: 'In person', removeHref: '/opportunities' },
    ])
  })

  test('removing the last filter links to the unfiltered list', () => {
    assert.equal(activeFilters({ ...none, skill: 'Math' })[0].removeHref, '/opportunities')
  })
})

describe('discoveryView', () => {
  test('reports a failed load even when some rows came back, and carries no list', () => {
    assert.deepEqual(discoveryView(rows, true, none), { state: 'failed' })
    assert.deepEqual(discoveryView([], true, { ...none, skill: 'Tutoring' }), { state: 'failed' })
  })

  test('is empty when the filters match nothing', () => {
    assert.deepEqual(discoveryView(rows, false, { ...none, skill: 'Welding' }), { state: 'empty', list: [] })
  })

  test('is empty when there are no open opportunities at all', () => {
    assert.deepEqual(discoveryView([], false, none), { state: 'empty', list: [] })
  })

  test('returns the filtered list when something matches', () => {
    const view = discoveryView(rows, false, { ...none, cause: 'Education', mode: 'remote' })
    assert.equal(view.state, 'results')
    assert.deepEqual(view.state === 'results' ? view.list.map(r => r.id) : [], ['b'])
  })

  test('keeps the filters for the retry link after a failed load', () => {
    const filters: DiscoveryFilters = { q: 'help', cause: '', skill: 'Tutoring', mode: 'remote' }
    assert.equal(discoveryView(rows, true, filters).state, 'failed')
    assert.equal(discoveryHref(filters), '/opportunities?q=help&skill=Tutoring&mode=remote')
  })
})
