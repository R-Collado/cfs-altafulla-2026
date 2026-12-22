import type { Match } from '../data/matches';
import { hasScore, matchDate, selectAtKickoff } from './matches.mjs';

const labels = {
    ca: {
        last: 'Últim partit',
        round: 'J',
        pending: 'Resultat pendent',
        noNext: 'Cap partit programat',
        noLast: 'Encara no hi ha partits disputats',
        time: 'Hora pendent',
    },
    es: {
        last: 'Último partido',
        round: 'J',
        pending: 'Resultado pendiente',
        noNext: 'Sin partidos programados',
        noLast: 'Aún no se han disputado partidos',
        time: 'Hora pendiente',
    },
    en: {
        last: 'Last match',
        round: 'MD',
        pending: 'Result pending',
        noNext: 'No matches scheduled',
        noLast: 'No matches played yet',
        time: 'Time pending',
    },
};

export function fixtureSummary(
    games: Match[],
    locale: keyof typeof labels,
    today = matchDate()
) {
    const { last, next } = selectAtKickoff(today, games);
    const t = labels[locale];
    const round = (game: Match) =>
        t.round + String(game.matchday).padStart(2, '0');
    const date =
        next &&
        new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : locale, {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
            timeZone: 'UTC',
        }).format(new Date(next.date));

    return {
        league: next ? `Primera Divisió Catalana · ${round(next)}` : '',
        home: next?.home ?? t.noNext,
        away: next ? `vs ${next.away}` : '',
        date: date ? date[0].toLocaleUpperCase(locale) + date.slice(1) : '',
        time: next ? next.time || t.time : '',
        venue: next?.venue?.replaceAll('´', '’') ?? '',
        last: last ? `${t.last}　/　${round(last)}` : t.last,
        lastHome: last?.home ?? '',
        lastAway: last?.away ?? '',
        score: !last
            ? t.noLast
            : hasScore(last)
              ? `${last.homeScore}–${last.awayScore}`
              : t.pending,
        pending: !last || !hasScore(last),
    };
}
