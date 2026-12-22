import type { Match } from '../data/matches';
import { hasScore, matchDate } from './matches.mjs';
import { localeCode, messages } from '../i18n';
import { squads } from '../i18n/squads';
import { calendar } from '../i18n/calendar';

type TeamMatch = Match & { side: 'home' | 'away' };

export function teamMatches(
    games: TeamMatch[],
    locale: ReturnType<typeof localeCode>,
    today = matchDate()
) {
    const labels = squads[locale];
    const format = new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : locale, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
    });
    const future = games.filter(
        (game) =>
            game.date >= today && game.status === 'scheduled' && !hasScore(game)
    );
    const past = games.filter(
        (game) =>
            game.status === 'finished' ||
            hasScore(game) ||
            (game.status === 'scheduled' && game.date < today)
    );

    function row(game: TeamMatch, label: string, upcoming: boolean) {
        const pending = !upcoming && !hasScore(game);
        return {
            ...game,
            upcoming,
            label: pending ? calendar[locale].pending : label,
            displayDate: format.format(new Date(game.date)),
            value: hasScore(game)
                ? `${game.homeScore} – ${game.awayScore}`
                : pending
                  ? '–'
                  : game.time || '–',
            venue: game.venue?.replaceAll('´', '’'),
        };
    }

    return [
        ...future
            .slice(0, 2)
            .map((game, i) =>
                row(game, i ? labels.following : messages(locale).next, true)
            ),
        ...past
            .slice(-2)
            .reverse()
            .map((game, i) =>
                row(game, i ? labels.result : labels.last, false)
            ),
    ];
}
