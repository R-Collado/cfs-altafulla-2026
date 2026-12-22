const madridDate = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/Madrid',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
});

export function matchDate(now = new Date()) {
    return madridDate.format(now);
}

export function kickoff(game) {
    return game.date + 'T' + (game.time || '').padStart(5, '0');
}

export function hasScore(game) {
    return Number.isInteger(game.homeScore) && Number.isInteger(game.awayScore);
}

// A published result takes priority if the fixture is still in the schedule.
export function mergeMatches(fixtures, results) {
    const rounds = new Map();
    for (const match of [...fixtures, ...results]) {
        // FCF calendar exports omit official round numbers.
        const key = match.matchday ?? JSON.stringify([match.date, match.home, match.away]);
        rounds.set(key, match);
    }
    return [...rounds.values()].sort((a, b) =>
        kickoff(a).localeCompare(kickoff(b))
    );
}

export function selectAtKickoff(local, games) {
    const today = local.slice(0, 10);
    let last = null;
    let next = null;

    for (const game of games) {
        if (!game.date || !['scheduled', 'finished'].includes(game.status))
            continue;

        // An unscored fixture stays upcoming through its local match day.
        const completed = game.status === 'finished' || hasScore(game);
        if (game.date < today || (completed && game.date === today)) {
            if (!last || kickoff(game) > kickoff(last)) last = game;
        } else if (!completed && (!next || kickoff(game) < kickoff(next))) {
            next = game;
        }
    }
    return { last, next };
}
