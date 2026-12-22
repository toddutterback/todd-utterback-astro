// @ts-check
import { defineConfig } from 'astro/config';
import { markLine } from './src/lib/markLine.ts';

// https://astro.build/config
export default defineConfig({
	site: 'https://toddutterback.com',
	markdown: { rehypePlugins: [markLine] },
	// Functions don't run in `npm run dev`, so the pushup counter talks to the live one.
	vite: { server: { proxy: { '/api': { target: 'https://toddutterback.com', changeOrigin: true } } } },
});
