import { describe, expect, it } from 'vitest'
import { blindOrder, newProfile, type Profile } from '../model'
import { parseImport, toCSV, toJSON, toMarkdown } from '../exchange'
import { categoryWinners, conceptMean, hybridSuggestion, preferenceTally, ranking, winnerFor } from '../scoring'

function profile(name: string, role: 'owner' | 'technical', ratings: Record<string, Partial<Record<string, number>>>): Profile {
  const p = newProfile(name, role, name)
  for (const [concept, values] of Object.entries(ratings)) Object.assign(p.concepts[concept as '01'].ratings, values)
  return p
}

describe('scoring', () => {
  const a = profile('a', 'owner', { '01': { header: 8, search: 6 }, '02': { header: 9, 'overall-preference': 7 } })
  const b = profile('b', 'technical', { '01': { header: 6 }, '02': { header: 5, search: 4 }, '03': { search: 10, 'overall-preference': 9 } })

  it('averages answered ratings only and counts them', () => {
    expect(conceptMean([a, b], '01')).toEqual({ mean: 20 / 3, count: 3 })
    expect(conceptMean([a, b], '04')).toEqual({ mean: null, count: 0 })
    expect(conceptMean([a, b], '01', 'header').mean).toBe(7)
  })

  it('ranks with shared ranks for ties and unanswered concepts last', () => {
    const rows = ranking([profile('t', 'owner', { '01': { header: 5 }, '02': { header: 5 }, '03': { header: 2 } })])
    expect(rows.map((row) => [row.concept, row.rank])).toEqual([['01', 1], ['02', 1], ['03', 3], ['04', null], ['05', null]])
  })

  it('reports ties as ties in category winners', () => {
    const tied = profile('t', 'owner', { '01': { header: 7 }, '02': { header: 7 } })
    expect(winnerFor([tied], 'header').concepts).toEqual(['01', '02'])
    expect(categoryWinners([tied]).find((w) => w.dimension === 'search')!.concepts).toEqual([])
  })

  it('derives a hybrid only from the data', () => {
    expect(hybridSuggestion([]).base).toBeNull()
    const hybrid = hybridSuggestion([a, b])
    expect(hybrid.base?.concept).toBe('03')
    expect(hybrid.items.find((item) => item.dimension === 'header')?.concepts).toEqual(['01', '02'])
  })

  it('tallies preferences', () => {
    const p = profile('p', 'owner', {})
    p.preferred = '02'; p.runnerUp = '01'
    expect(preferenceTally([p]).find((row) => row.concept === '02')).toMatchObject({ preferred: 1, runnerUp: 0 })
  })
})

describe('blind order', () => {
  it('is stable per seed and a permutation', () => {
    expect(blindOrder(42)).toEqual(blindOrder(42))
    expect([...blindOrder(7)].sort()).toEqual(['01', '02', '03', '04', '05'])
  })
})

describe('export and import', () => {
  const p = profile('Μαρία', 'owner', { '01': { header: 8, logo: 3 } })
  p.preferred = '01'; p.runnerUp = '02'
  p.concepts['01'].components = ['header']
  p.concepts['01'].comments = 'Καλό, "καθαρό"'

  it('round-trips JSON', () => {
    const result = parseImport(toJSON({ version: 1, activeId: p.id, profiles: [p] }))
    expect(result.ok).toBe(true)
    if (result.ok) expect(result.profiles[0]).toEqual(p)
  })

  it('writes one CSV row per evaluator x concept x dimension with empty unanswered cells', () => {
    const rows = toCSV([p]).trim().split('\r\n')
    expect(rows).toHaveLength(1 + 5 * 23)
    expect(rows.some((row) => row.endsWith(',header,Κεφαλίδα,8'))).toBe(true)
    expect(rows.some((row) => row.endsWith(',search,Αναζήτηση,'))).toBe(true)
  })

  it('writes a markdown report', () => {
    const md = toMarkdown([p])
    expect(md).toContain('## Συνολική κατάταξη')
    expect(md).toContain('δεν αποτελεί σύσταση των δημιουργών')
  })

  it('rejects invalid files with readable errors', () => {
    expect(parseImport('{nope')).toMatchObject({ ok: false })
    expect(parseImport('[]')).toMatchObject({ ok: false })
    expect(parseImport(JSON.stringify({ schema: 'x', version: 1, profiles: [] }))).toMatchObject({ ok: false })
    const bad = JSON.parse(toJSON({ version: 1, activeId: null, profiles: [p] }))
    bad.profiles[0].concepts['01'].ratings.header = 11
    bad.profiles[0].concepts['09'] = {}
    bad.profiles[0].runnerUp = '01'
    const result = parseImport(JSON.stringify(bad))
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.errors.length).toBeGreaterThanOrEqual(3)
  })
})
