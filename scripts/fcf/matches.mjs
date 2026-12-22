import results from '../../src/data/competition/primer-equip/results.json' with { type: 'json' }
import fixtures from '../../src/data/competition/primer-equip/fixtures.json' with { type: 'json' }
import { matchDate, mergeMatches, selectAtKickoff } from '../../src/lib/matches.mjs'

export { kickoff, selectAtKickoff } from '../../src/lib/matches.mjs'

export const matches = mergeMatches(fixtures, results)

export function selectMatches(now = new Date(), games = matches) {
  return selectAtKickoff(matchDate(now), games)
}

export async function squadMatches(slug = 'primer-equip') {
  if (slug === 'primer-equip') return matches
  if (!['senior-b', 'juvenil'].includes(slug)) throw Error('Unknown squad: ' + slug)
  const { readFile } = await import('node:fs/promises')
  const read = async file => {
    const path = new URL('../../src/data/competition/' + slug + '/' + file + '.json', import.meta.url)
    return JSON.parse(await readFile(path, 'utf8'))
  }
  try {
    return mergeMatches(await read('fixtures'), await read('results'))
  } catch (error) {
    if (error.code === 'ENOENT') throw Error('Calendar not yet imported for ' + slug)
    throw error
  }
}

if (import.meta.main) {
  try {
    const games = await squadMatches(process.argv[2])
    console.log(JSON.stringify(selectMatches(new Date(), games), null, 2))
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
