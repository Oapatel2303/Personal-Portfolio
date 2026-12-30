import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const https = z.url({ protocol: /^https$/ });
const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string().min(1),
    summary: z.string().min(1),
    status: z.string(),
    order: z.number().int(),
    technologies: z.array(z.string()).default([]),
    accent: z.enum(['aqua', 'violet', 'blue', 'amber']).default('violet'),
    archived: z.boolean().default(false),
    source: https.optional(),
    demo: https.optional(),
    screenshots: z.array(z.object({
      file: z.string(),
      alt: z.string().min(1),
      caption: z.string().optional(),
      width: z.number().int().positive(),
      height: z.number().int().positive(),
    })).default([]),
  }),
});

export const collections = { projects };
