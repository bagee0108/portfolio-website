// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // Free Vercel address for launch. Change it here when a custom domain is set up.
  site: 'https://bageerathan.vercel.app',
  integrations: [react(), mdx(), sitemap()],
  experimental: {
    // Self-hosted at build time instead of a render-blocking stylesheet
    // from Google: same families, weights and styles as before.
    fonts: [
      {
        provider: fontProviders.google(),
        name: 'Instrument Serif',
        cssVariable: '--font-instrument',
        weights: [400],
        styles: ['normal', 'italic'],
        subsets: ['latin', 'latin-ext'],
        fallbacks: ['Times New Roman', 'serif'],
      },
      {
        provider: fontProviders.google(),
        name: 'IBM Plex Sans',
        cssVariable: '--font-plex',
        weights: [400, 500, 600],
        styles: ['normal', 'italic'],
        subsets: ['latin', 'latin-ext'],
        fallbacks: ['system-ui', 'sans-serif'],
      },
      {
        provider: fontProviders.google(),
        name: 'JetBrains Mono',
        cssVariable: '--font-jetbrains',
        weights: [400, 500],
        styles: ['normal'],
        subsets: ['latin', 'latin-ext'],
        fallbacks: ['ui-monospace', 'monospace'],
      },
    ],
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
