// Share cards: the 1200 × 630 image shown when a page is linked on LinkedIn and elsewhere.
// Made at build time, one per essay from its `line`, plus one for everything else.

import type { APIRoute } from 'astro';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import satori from 'satori';
import sharp from 'sharp';
import { curl, essays, lineOf } from '../../lib/thoughts';
import { SITE } from '../../site';

const font = (weight: number) =>
	readFile(join(process.cwd(), `node_modules/@fontsource/familjen-grotesk/files/familjen-grotesk-latin-${weight}-normal.woff`));

export async function getStaticPaths() {
	const cards = (await essays()).map((essay) => ({
		params: { card: essay.slug },
		props: { line: lineOf(essay), title: essay.data.line ? curl(essay.data.title) : '' },
	}));
	return [
		...cards,
		{ params: { card: 'site' }, props: { line: 'I care about building durable teams, software, and systems.', title: 'toddutterback.com' } },
	];
}

const el = (style: object, children: unknown) => ({ type: 'div', props: { style: { display: 'flex', ...style }, children } });

export const GET: APIRoute = async ({ props }) => {
	const { line, title } = props as { line: string; title: string };
	const card = el(
		{
			boxSizing: 'border-box',
			width: 1200,
			height: 630,
			flexDirection: 'column',
			justifyContent: 'space-between',
			padding: '66px 75px 60px',
			background: '#f4c430',
			color: '#161614',
			fontFamily: 'Familjen Grotesk',
		},
		[
			el({ fontSize: line.length > 110 ? 68 : 85, fontWeight: 600, lineHeight: 1.04, letterSpacing: '-0.022em', textWrap: 'balance' }, line),
			el({ justifyContent: 'space-between', fontSize: 35, lineHeight: 1.2 }, [
				el({ fontWeight: 700, maxWidth: 800 }, title),
				el({ fontWeight: 600 }, SITE.name),
			]),
		],
	);
	const svg = await satori(card as Parameters<typeof satori>[0], {
		width: 1200,
		height: 630,
		fonts: [
			{ name: 'Familjen Grotesk', data: await font(600), weight: 600 },
			{ name: 'Familjen Grotesk', data: await font(700), weight: 700 },
		],
	});
	const png = await sharp(Buffer.from(svg)).png().toBuffer();
	return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
