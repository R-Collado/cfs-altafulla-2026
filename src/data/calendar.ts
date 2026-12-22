import { kickoff, mergeMatches } from '../lib/matches.mjs';
import { matches, type Match } from './matches';
import { teams } from './teams';

// Keep the homepage feed first-team only. Merge each additional squad separately
// because different teams can share a matchday number.
const files = import.meta.glob<Match[]>(
    './competition/*/{fixtures,results}.json',
    {
        eager: true,
        import: 'default',
    }
);

function schedule(id: string): Match[] {
    if (id === 'primer-equip') return matches;
    const directory = './competition/' + id;
    return mergeMatches(
        files[directory + '/fixtures.json'] ?? [],
        files[directory + '/results.json'] ?? []
    );
}

export const calendarGames = teams
    .flatMap((team) =>
        schedule(team.id)
            .filter((game) => game.date)
            .map((game) => ({
                ...game,
                team,
                side: /\bALTAFULLA\b/i.test(game.home)
                    ? ('home' as const)
                    : ('away' as const),
                competition:
                    team.id === 'primer-equip'
                        ? 'Primera Divisió Catalana · Grup 9'
                        : '',
            }))
    )
    .sort((a, b) => kickoff(a).localeCompare(kickoff(b)));
