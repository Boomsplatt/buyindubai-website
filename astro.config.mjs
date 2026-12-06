// Site URL is used for canonical links and the sitemap.
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://buyindubai.com.au',
  output: 'static',
  integrations: [sitemap({ filter: (page) => !page.includes('/thank-you') })],
});
