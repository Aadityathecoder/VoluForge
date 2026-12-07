import { describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { discoveryHref, parseDiscoveryFilters, type DiscoveryFilters } from '../../lib/opportunityFilters.ts'

const none: DiscoveryFilters = { q: '', cause: '', skill: '', mode: '' }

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
