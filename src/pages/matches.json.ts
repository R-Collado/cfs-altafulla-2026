import { matches } from '../data/matches';

export function GET() {
    return Response.json(matches);
}
