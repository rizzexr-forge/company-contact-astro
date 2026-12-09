import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Коллекция "team": один JSON-файл = один человек.
// Если в файле ошибка (нет name, не тот тип), Astro скажет об этом при запуске.
const team = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/team' }),
  schema: z.object({
    order: z.number(),                       // порядок на странице
    name: z.string(),
    role: z.string(),
    photo: z.string(),                       // путь к фото, например /assets/images/sam.png
    bio: z.string(),
    career: z.array(
      z.object({
        title: z.string(),                   // должность
        company: z.string(),                 // компания (выделяется жирным)
        note: z.string().optional(),         // пометка, например "(acquired by ...)"
      }),
    ),
    education: z.array(z.string()),
    linkedin: z.string(),
    email: z.string(),
    pages: z.array(z.enum(['electricity', 'renewable'])), // на каких страницах показывать
  }),
});

// Коллекция "faq": один файл на страницу (electricity.json, renewable.json).
// Эти же вопросы показываются на странице и попадают в JSON-LD (FAQPage).
const faq = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/faq' }),
  schema: z.object({
    items: z.array(z.object({ q: z.string(), a: z.string() })),
  }),
});

export const collections = { team, faq };
