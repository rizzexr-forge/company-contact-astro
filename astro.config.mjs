// @ts-check
import { defineConfig, envField } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';

export default defineConfig({
  site: 'https://marvel-power-group.vercel.app',
  adapter: vercel(),
  integrations: [sitemap()],
  // Секреты для формы. Значения берутся из файла .env (локально) или
  // из настроек Vercel (на сайте). В код и в git они не попадают.
  env: {
    schema: {
      RESEND_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      MAIL_TO: envField.string({ context: 'server', access: 'secret', optional: true }),
      MAIL_FROM: envField.string({ context: 'server', access: 'secret', optional: true }),
      HUBSPOT_TOKEN: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
});
