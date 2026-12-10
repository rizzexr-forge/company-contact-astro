import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const team = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/team' }),
  schema: z.object({
    order: z.number(),
    name: z.string(),
    role: z.string(),
    photo: z.string(),
    bio: z.string(),
    career: z.array(
      z.object({
        title: z.string(),
        company: z.string(),
        note: z.string().optional(),
      }),
    ),
    education: z.array(z.string()),
    linkedin: z.string(),
    email: z.string(),
    pages: z.array(z.enum(['electricity', 'renewable'])),
  }),
});

export const collections = { team };
