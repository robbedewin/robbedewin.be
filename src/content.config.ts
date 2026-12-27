import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    description: z.string(),
    tags: z.array(z.string()).default([]),
    kicker: z.string().optional(),
    order: z.number(),
    featured: z.boolean().default(false),
    period: z.string().optional(),
    repo: z.url().optional(),
    repoLabel: z.string().optional(),
    lang: z.enum(['en', 'nl']).default('en'),
  }),
});

export const collections = { projects };
