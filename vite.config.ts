import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';
import { BLOG_POSTS } from './src/data/blogPosts';
import { prerenderPublic } from './scripts/prerender-public';

import { cloudflare } from "@cloudflare/vite-plugin";

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), cloudflare(), {
      name: 'opensourcehub-sitemap',
      apply: 'build',
      writeBundle(options) { if (options.dir) prerenderPublic(options.dir); },
      generateBundle() {
        const base = 'https://opensourcehub.in';
        const core = ['/', '/trending', '/agents', '/benchmarks', '/compare', '/companies', '/blog', '/about', '/docs', '/privacy', '/terms', '/contact'];
        const routes = [...new Set([...core, ...BLOG_POSTS.map(post => '/blog/' + encodeURIComponent(post.slug))])];
        const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
          routes.map(route => '  <url><loc>' + base + route + '</loc></url>').join('\n') + '\n</urlset>\n';
        this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: xml });
      }
    }],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});