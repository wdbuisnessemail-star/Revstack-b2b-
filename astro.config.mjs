import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://revstack-b2b.workers.dev',
  integrations: [sitemap()],
});
