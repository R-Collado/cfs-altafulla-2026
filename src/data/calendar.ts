import { kickoff, mergeMatches } from '../lib/matches.mjs';
import type { Match } from './matches';
import { teams } from './teams';

// Merge by squad because different teams share matchday numbers.
type CalendarMatch = Match & { url?: string; id?: string };
const files = import.meta.glob<CalendarMatch[]>(
    './competition/*/{fixtures,results}.json',
    {
        eager: true,
        import: 'default',
    }
);

function schedule(id: string): CalendarMatch[] {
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
                competition: game.matchday == null ? '' : team.competition,
            }))
    )
    .sort((a, b) => kickoff(a).localeCompare(kickoff(b)));
