import { defineConfig, envField } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import node from '@astrojs/node';

export default defineConfig({
  site: 'https://marvelpowergroup.com',
  adapter: node({ mode: 'standalone' }),
  integrations: [sitemap()],
  env: {
    schema: {
      RESEND_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      MAIL_TO: envField.string({ context: 'server', access: 'secret', optional: true }),
      MAIL_FROM: envField.string({ context: 'server', access: 'secret', optional: true }),
      HUBSPOT_TOKEN: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
});
