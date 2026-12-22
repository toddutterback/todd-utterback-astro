export interface Env {
	PUSHUP_WEBHOOK_URL: string;
	PUSHUP_PASSCODE: string;
}

type Body = {
	passcode?: unknown;
	/** Only check the passcode; save nothing. */
	check?: unknown;
	date?: unknown;
	time?: unknown;
	count?: unknown;
	style?: unknown;
	recordedAt?: unknown;
};

const STYLES = ['standard', 'wide', 'narrow'];

function json(data: unknown, status = 200) {
	return new Response(JSON.stringify(data), {
		status,
		headers: {
			'content-type': 'application/json; charset=utf-8',
			'cache-control': 'no-store',
		},
	});
}

/** Compares hashes, so timing says nothing about how close a guess was. */
async function matches(given: string, expected: string): Promise<boolean> {
	const digest = async (s: string) =>
		new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
	const [a, b] = await Promise.all([digest(given), digest(expected)]);
	let diff = 0;
	for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
	return diff === 0;
}

export const onRequestGet: PagesFunction<Env> = async () => json({ ok: true });

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
	let body: Body | null;
	try {
		body = await request.json();
	} catch {
		return json({ ok: false, error: 'INVALID_JSON' }, 400);
	}
	if (!body || typeof body !== 'object') return json({ ok: false, error: 'INVALID_JSON' }, 400);

	const expected = (env.PUSHUP_PASSCODE ?? '').trim();
	if (!expected || !env.PUSHUP_WEBHOOK_URL) return json({ ok: false, error: 'NOT_CONFIGURED' }, 500);

	const given = typeof body.passcode === 'string' ? body.passcode.trim() : '';
	if (!(await matches(given, expected))) return json({ ok: false, error: 'WRONG_PASSCODE' }, 401);
	if (body.check === true) return json({ ok: true });

	const count = Number(body.count);
	const style = String(body.style ?? 'standard');
	if (!Number.isInteger(count) || count < 1 || count > 1000 || !STYLES.includes(style)) {
		return json({ ok: false, error: 'INVALID_SET' }, 400);
	}

	try {
		const url = new URL(env.PUSHUP_WEBHOOK_URL);
		const params = {
			date: String(body.date ?? ''),
			time: String(body.time ?? ''),
			count: String(count),
			style,
			recordedAt: String(body.recordedAt || new Date().toISOString()),
			passcode: expected,
			v: String(Date.now()),
		};
		for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);

		const res = await fetch(url.toString(), { redirect: 'follow' });
		if (!res.ok) return json({ ok: false, error: `WEBHOOK_HTTP_${res.status}` }, 502);

		// Apps Script answers 200 even when it refuses, so read the answer if it's JSON.
		const answer = (await res.json().catch(() => null)) as { ok?: unknown } | null;
		if (answer?.ok === false) return json({ ok: false, error: 'WEBHOOK_REFUSED' }, 502);
		return json({ ok: true });
	} catch {
		// No detail in the answer: the error text can contain the webhook URL.
		return json({ ok: false, error: 'WEBHOOK_FETCH_FAILED' }, 502);
	}
};
