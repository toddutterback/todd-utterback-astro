// @ts-check
import { defineConfig } from 'astro/config';
import { markLine } from './src/lib/markLine.ts';

// https://astro.build/config
export default defineConfig({
	site: 'https://toddutterback.com',
	markdown: { rehypePlugins: [markLine] },
});
