import results from '../../src/data/competition/primer-equip/results.json' with { type: 'json' }
import fixtures from '../../src/data/competition/primer-equip/fixtures.json' with { type: 'json' }
import { matchDate, mergeMatches, selectAtKickoff } from '../../src/lib/matches.mjs'

export { kickoff, selectAtKickoff } from '../../src/lib/matches.mjs'

export const matches = mergeMatches(fixtures, results)

export function selectMatches(now = new Date(), games = matches) {
  return selectAtKickoff(matchDate(now), games)
}

if (import.meta.main) console.log(JSON.stringify(selectMatches(), null, 2))
