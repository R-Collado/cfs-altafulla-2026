// Run with node scripts/fcf/import-league.mjs <senior-b|juvenil> <partidos.json>
import { readFile, writeFile } from 'node:fs/promises';
import { kickoff } from '../../src/lib/matches.mjs';

const teamIds = { 'senior-b': '58199211', juvenil: '54624236' };
const [team, file] = process.argv.slice(2);
if (!Object.hasOwn(teamIds, team) || !file) {
    throw Error('Expected senior-b or juvenil and a path to partidos.json');
}

const directory = new URL(
    `../../src/data/competition/${team}/`,
    import.meta.url
);
const read = async (path) => JSON.parse(await readFile(path, 'utf8'));
const fixturesFile = new URL('fixtures.json', directory);
const resultsFile = new URL('results.json', directory);
const { partidos } = await read(file);
const league = [];
const clean = (value) => value.trim().replace(/\s+/g, ' ');

for (const row of Object.values(partidos).flat()) {
    const ids = [row.CODEQUIPO_CASA, row.CODEQUIPO_FUERA];
    if (!ids.includes(teamIds[team]) || ids.includes('-1')) continue;
    const finished = row.CERRADA === '1';
    const matchday = Number(row.JORNADA);
    if (
        row.TEMPORADA_SLUG !== '2026-2027' ||
        !Number.isInteger(matchday) ||
        matchday < 1 ||
        !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:00$/.test(row.COMIENZO1) ||
        !row.MATCH_URL?.startsWith('/partit/') ||
        ![row.GOLES_CASA, row.GOLES_FUERA].every((score) =>
            finished ? /^\d+$/.test(score) : score === null
        ) ||
        row.ESTADO !== (finished ? '1' : '0')
    )
        throw Error(
            `Check the FCF data for round ${row.JORNADA} before importing`
        );

    league.push({
        matchday,
        date: row.COMIENZO1.slice(0, 10),
        time: row.COMIENZO1.slice(11, 16),
        home: clean(row.NOMBRE_CASA),
        away: clean(row.NOMBRE_FUERA),
        homeScore: finished ? Number(row.GOLES_CASA) : null,
        awayScore: finished ? Number(row.GOLES_FUERA) : null,
        venue: clean(row.CAMPO || row.CAMPO_OFICIAL || '') || null,
        status: finished ? 'finished' : 'scheduled',
        id: row.CODACTA,
        url: 'https://www.fcf.cat' + row.MATCH_URL,
    });
}

const rounds = new Set(league.map((game) => game.matchday));
if (!league.length || rounds.size !== league.length) {
    throw Error('No matching games or duplicate rounds in snapshot');
}

const previous = [...(await read(fixturesFile)), ...(await read(resultsFile))];
for (const game of previous) {
    if (game.matchday == null) {
        // Keep ICS-only games out of the league numbering.
        if (
            !league.some(
                (item) =>
                    item.home === game.home &&
                    item.away === game.away &&
                    item.date === game.date
            )
        ) {
            league.push(game);
        }
        continue;
    }
    const updated = league.find((item) => item.matchday === game.matchday);
    if (
        !updated ||
        (game.status === 'finished' && updated.status !== 'finished')
    ) {
        throw Error(
            `Snapshot would remove a fixture or result in round ${game.matchday}`
        );
    }
}

league.sort((a, b) => kickoff(a).localeCompare(kickoff(b)));
for (const [path, status] of [
    [fixturesFile, 'scheduled'],
    [resultsFile, 'finished'],
]) {
    const games = league.filter((game) => game.status === status);
    await writeFile(path, JSON.stringify(games, null, 2) + '\n');
    console.log(team, status, games.length);
}
