import { defineCollection, z } from 'astro:content';

// Drafts show up in `npm run dev` with a "Draft" label and are left out of the built site.

const thoughts = defineCollection({
	type: 'content',
	schema: z.object({
		title: z.string(),
		description: z.string().optional(),
		/**
		 * The essay's best sentence, copied exactly from its text. It introduces the essay on the home
		 * page, is highlighted where it appears, and goes on the share card. Falls back to the title.
		 */
		line: z.string().optional(),
		publishedAt: z.date(),
		updatedAt: z.date().optional(),
		draft: z.boolean().default(false),
	}),
});

/** Short posts: a sentence or a few, shown whole. No title needed. */
const notes = defineCollection({
	type: 'content',
	schema: z.object({
		publishedAt: z.date(),
		draft: z.boolean().default(false),
	}),
});

export const collections = { thoughts, notes };
