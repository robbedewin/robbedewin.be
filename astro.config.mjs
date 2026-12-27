// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import svelte from '@astrojs/svelte';

export default defineConfig({
  site: 'https://robbedewin.be',
  trailingSlash: 'ignore',
  // Astro 7's default ('jsx') drops a line break next to a tag, which glues
  // words together in the CV and the project text ("subtilisgenomes").
  compressHTML: true,
  integrations: [sitemap(), svelte()],
  vite: {
    build: {
      // The browsers the site supported on Astro 5. Vite 8's own default starts
      // at Safari 16.4 and writes the phone breakpoints as `(width<=640px)`,
      // which older iPhones ignore, so they would get the desktop layout.
      target: ['chrome87', 'edge88', 'firefox78', 'safari14'],
    },
  },
  markdown: {
    shikiConfig: { theme: 'github-dark-dimmed' },
  },
});
