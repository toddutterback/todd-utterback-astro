import { getCollection, type CollectionEntry } from 'astro:content';

export type Essay = CollectionEntry<'thoughts'>;
export type Note = CollectionEntry<'notes'>;

const visible = ({ data }: { data: { draft: boolean } }) => import.meta.env.DEV || !data.draft;
const newestFirst = (a: Essay | Note, b: Essay | Note) =>
	b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf();

export const essays = async () => (await getCollection('thoughts', visible)).sort(newestFirst);
export const notes = async () => (await getCollection('notes', visible)).sort(newestFirst);

/** Essays and notes together, newest first. */
export const everything = async () => [...(await essays()), ...(await notes())].sort(newestFirst);

/** Front matter is typed with straight quotes; show curly ones, as the essay text does. */
export const curl = (s: string) =>
	s
		.replace(/(^|[\s(\[])"/g, '$1“')
		.replace(/"/g, '”')
		.replace(/(^|[\s(\[])'/g, '$1‘')
		.replace(/'/g, '’');

export const lineOf = (essay: Essay) => curl(essay.data.line ?? essay.data.title);

/** Plain opening text of a note, for its page title and description. */
export function noteText(note: Note, max = 150) {
	const text = curl(
		note.body
			.replace(/!\[[^\]]*\]\([^)]*\)/g, '')
			.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
			.replace(/[*_`>#]/g, '')
			.replace(/\s+/g, ' ')
			.trim(),
	);
	return text.length <= max ? text : `${text.slice(0, max).replace(/\s+\S*$/, '')}…`;
}

// Dates in front matter are UTC midnight; formatting in UTC keeps them on the day that was typed.
const fmt = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' });
export const formatDate = (d: Date) => fmt.format(d);
