// The two drawings on the Moon WiFi page: a laser beam of light travelling between Earth and the
// Moon, and the speedometer dial. Both sit on a panel that is night-colored in either theme.

const LIGHT = '#eceae3';
const YELLOW = '#f4c430';
const TRACK = '#3b3a36';

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Size a canvas to its box at device resolution; returns its CSS width. */
function fit(canvas: HTMLCanvasElement) {
	const { width, height } = canvas.getBoundingClientRect();
	const dpr = Math.min(window.devicePixelRatio || 1, 2);
	canvas.width = Math.round(width * dpr);
	canvas.height = Math.round(height * dpr);
	return { width, dpr };
}

export type BeamMode = 'idle' | 'download' | 'upload';

/** Dashes of light on an arc. Download runs Moon → Earth, upload Earth → Moon; `rate` sets the speed. */
export function laserBeam(canvas: HTMLCanvasElement, earth: HTMLElement, moon: HTMLElement) {
	const ctx = canvas.getContext('2d')!;
	let mode: BeamMode = 'idle';
	let rate = 0;
	let offset = 0;

	const centerOf = (el: HTMLElement) => {
		const c = canvas.getBoundingClientRect();
		const r = el.getBoundingClientRect();
		return { x: r.left - c.left + r.width / 2, y: r.top - c.top + r.height / 2 };
	};

	function draw() {
		const e = centerOf(earth);
		const m = centerOf(moon);
		const gap = earth.offsetWidth / 2 + 10;
		ctx.clearRect(0, 0, canvas.width, canvas.height);
		ctx.beginPath();
		ctx.moveTo(e.x + gap, e.y);
		ctx.quadraticCurveTo((e.x + m.x) / 2, (e.y + m.y) / 2 - 36, m.x - gap, m.y);
		ctx.lineCap = 'round';
		ctx.lineWidth = 3;
		ctx.strokeStyle = mode === 'idle' ? TRACK : mode === 'download' ? YELLOW : LIGHT;
		ctx.setLineDash(mode === 'idle' ? [1, 11] : [14, 14]);
		ctx.lineDashOffset = offset;
		ctx.stroke();
	}

	function frame() {
		if (mode === 'idle') return;
		const speed = 1.5 + Math.min(rate, 1.5) * 5;
		offset += mode === 'download' ? speed : -speed;
		draw();
		requestAnimationFrame(frame);
	}

	new ResizeObserver(() => {
		const { dpr } = fit(canvas);
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		draw();
	}).observe(canvas);

	return {
		set(next: BeamMode, nextRate = rate) {
			const wasIdle = mode === 'idle';
			mode = next;
			rate = nextRate;
			if (mode === 'idle' || reduceMotion()) draw();
			else if (wasIdle) requestAnimationFrame(frame);
		},
	};
}

/**
 * The dial, drawn in the viewBox units of the SVG laid over it (-40 -5 330 240).
 * Arc center (130, 155), radius 90, a 240° sweep from 150°.
 */
export function speedDial(canvas: HTMLCanvasElement) {
	const ctx = canvas.getContext('2d')!;
	const CX = 130;
	const CY = 155;
	const angleAt = (f: number) => ((150 + f * 240) * Math.PI) / 180;
	let state = { pct: 0, moonPct: 0.622, beating: false };

	function spoke(f: number, from: number, to: number, width: number, color: string) {
		const a = angleAt(f);
		ctx.beginPath();
		ctx.moveTo(CX + Math.cos(a) * from, CY + Math.sin(a) * from);
		ctx.lineTo(CX + Math.cos(a) * to, CY + Math.sin(a) * to);
		ctx.lineWidth = width;
		ctx.strokeStyle = color;
		ctx.stroke();
	}

	function arc(to: number, color: string) {
		ctx.beginPath();
		ctx.arc(CX, CY, 90, angleAt(0), angleAt(to));
		ctx.lineWidth = 12;
		ctx.strokeStyle = color;
		ctx.stroke();
	}

	function draw() {
		ctx.save();
		ctx.setTransform(1, 0, 0, 1, 0, 0);
		ctx.clearRect(0, 0, canvas.width, canvas.height);
		ctx.restore();
		arc(1, TRACK);
		if (state.pct > 0) arc(state.pct, YELLOW);
		spoke(state.moonPct, 78, 104, 3, state.beating ? YELLOW : LIGHT);
	}

	new ResizeObserver(() => {
		const { width, dpr } = fit(canvas);
		const k = (width / 330) * dpr;
		ctx.setTransform(k, 0, 0, k, 40 * k, 5 * k);
		draw();
	}).observe(canvas);

	return {
		set(next: Partial<typeof state>) {
			state = { ...state, ...next };
			draw();
		},
	};
}
