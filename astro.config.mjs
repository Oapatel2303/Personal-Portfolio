import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://oapatel2303.github.io',
  base: '/Personal-Portfolio/',
  trailingSlash: 'always',
  output: 'static',
  integrations: [sitemap()],
  devToolbar: { enabled: false },
});
