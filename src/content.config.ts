import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

const rosters = defineCollection({
    loader: file('src/data/rosters.json'),
    schema: z.object({
        players: z.array(
            z.object({
                name: z.string(),
                number: z.number().int().positive(),
                position: z.enum([
                    'goalkeepers',
                    'defenders',
                    'wingers',
                    'pivots',
                ]),
                captain: z.boolean().default(false),
            })
        ),
    }),
});

export const collections = { rosters };
