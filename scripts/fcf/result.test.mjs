import { selectMatches } from './matches.mjs'
import { mergeMatches } from '../../src/lib/matches.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { preview } from './result.mjs'

test('score preview is isolated and uses kickoff order', () => {
  const games = [3, 1, 2].map(matchday => ({
    matchday, date: '2027-01-0' + matchday, time: '19:00', status: 'scheduled',
  }))
  const before = structuredClone(games)
  const { last, next } = preview(['2', '0', '2'], games)
  assert.equal(last.homeScore, 0)
  assert.equal(last.awayScore, 2)
  assert.equal(next.matchday, 3)
  assert.equal(preview(['3','1','1'], games).next, null)
  assert.throws(() => preview(['2','-1','2'], games))
  assert.throws(() => preview(['2','0','0'], [last]))
  assert.deepEqual(games, before)
})

const fixture = { matchday: 10, date: '2027-01-09', time: '19:00', status: 'scheduled' }
const following = { ...fixture, matchday: 11, date: '2027-01-16' }

test('Madrid midnight advances an unscored fixture, including when input is unordered', () => {
  const games = [following, fixture]
  assert.deepEqual(selectMatches(new Date('2027-01-09T22:59:59Z'), games), {last: null, next: fixture})
  assert.deepEqual(selectMatches(new Date('2027-01-09T23:00:00Z'), games), {last: fixture, next: following})
})

test('published score takes precedence on match day, including 0–0', () => {
  const final = {...fixture, status: 'finished', homeScore: 0, awayScore: 0}
  const games = mergeMatches([fixture, following], [final])
  assert.deepEqual(selectMatches(new Date('2027-01-09T20:00Z'), games), { last: final, next: following })
})

test('a late result cannot replace a more recent match; no fixture after the season', () => {
  const old = {...fixture, matchday: 12, status: 'finished', homeScore: 1, awayScore: 3}
  assert.deepEqual(selectMatches(new Date('2027-01-17T12:00Z'), [old, following]), {last: following, next: null})
})

test('fixtures without a round stay distinct and accept a published result', () => {
  const home = {...fixture, matchday: null, home: 'Altafulla B', away: 'Valls'}
  const away = {...home, date: '2027-03-01', home: 'Valls', away: 'Altafulla B'}
  const final = {...home, status: 'finished', homeScore: 0, awayScore: 0}
  assert.deepEqual(mergeMatches([home, away], [final]), [final, away])
})
