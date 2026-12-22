import fixtures from './competition/primer-equip/fixtures.json';
import results from './competition/primer-equip/results.json';
import { mergeMatches } from '../lib/matches.mjs';

export type Match = Omit<
    (typeof fixtures | typeof results)[number],
    'url' | 'matchday' | 'venue'
> & {
    matchday: number | null;
    venue: string | null;
};

export const matches: Match[] = mergeMatches(fixtures, results).map(
    ({ url, ...game }) => game
);
