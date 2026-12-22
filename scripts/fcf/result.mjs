import { squadMatches, matches, kickoff, selectAtKickoff } from './matches.mjs'

export function preview(args, games = matches) {
  if (args.length !== 3 || !args.every(value => /^\d{1,3}$/.test(value)))
    throw Error('Usage: npm run result -- MATCHDAY HOME_SCORE AWAY_SCORE')

  const [matchday, homeScore, awayScore] = args.map(Number)
  const rows = games.filter(game => game.matchday === matchday)
  if (rows.length !== 1) throw Error('Unknown or duplicate matchday')
  const [game] = rows
  if (game.status !== 'scheduled') throw Error('This match is not scheduled')
  if (!game.date || !game.time) throw Error('Kickoff is still unknown')

  const finished = { ...game, homeScore, awayScore, status: 'finished' }
  const simulated = games.map(row => row === game ? finished : row)
  return selectAtKickoff(kickoff(game), simulated)
}

if (import.meta.main) {
  try {
    const args = process.argv.slice(2)
    const games = await squadMatches(args.length === 4 ? args.shift() : undefined)
    const { last, next } = preview(args, games)
    console.log('PREVIEW ONLY — no files changed')
    console.log(`Result (round ${last.matchday}): ${last.home} ${last.homeScore}–${last.awayScore} ${last.away}`)
    console.log(next ? `Next (round ${next.matchday}): ${next.home} vs ${next.away} · ${next.date} ${next.time}` : 'No later fixture scheduled')
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
