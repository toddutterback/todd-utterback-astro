// Rehype plugin: finds an essay's `line` in its text and wraps it in <mark id="line">.
// If the sentence isn't there nothing is marked, and src/pages/thoughts/[slug].astro stops the build.
// (Throwing here wouldn't: Astro logs it and publishes the essay with no text.)

type Node = { type: string; tagName?: string; value?: string; children?: Node[]; properties?: Record<string, unknown> };

const BLOCKS = new Set(['p', 'li', 'blockquote']);
const plain = (s: string) => s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s/g, ' ');
const textOf = (n: Node): string => (n.type === 'text' ? (n.value ?? '') : (n.children ?? []).map(textOf).join(''));

function markIn(block: Node, line: string): boolean {
	const start = plain(textOf(block)).indexOf(line);
	if (start < 0) return false;
	const end = start + line.length;

	const before: Node[] = [];
	const inside: Node[] = [];
	const after: Node[] = [];
	let at = 0;
	for (const child of block.children ?? []) {
		const text = textOf(child);
		const from = at;
		at += text.length;
		if (at <= start) before.push(child);
		else if (from >= end) after.push(child);
		else if (from >= start && at <= end) inside.push(child);
		else if (child.type === 'text') {
			// The sentence starts or ends partway through this text.
			const a = Math.max(0, start - from);
			const b = Math.min(text.length, end - from);
			if (a > 0) before.push({ type: 'text', value: text.slice(0, a) });
			inside.push({ type: 'text', value: text.slice(a, b) });
			if (b < text.length) after.push({ type: 'text', value: text.slice(b) });
		} else return false;
	}
	const mark: Node = { type: 'element', tagName: 'mark', properties: { id: 'line' }, children: inside };
	block.children = [...before, mark, ...after];
	return true;
}

function search(node: Node, line: string): boolean {
	for (const child of node.children ?? []) {
		if (search(child, line)) return true;
		if (child.tagName && BLOCKS.has(child.tagName) && markIn(child, line)) return true;
	}
	return false;
}

export function markLine() {
	return (tree: Node, file: { data: { astro?: { frontmatter?: { line?: string } } } }) => {
		const line = file.data.astro?.frontmatter?.line;
		if (line) search(tree, plain(line));
	};
}
