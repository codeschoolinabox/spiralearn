import { describe, expect, it } from 'vitest';

import indexSource from '../../../../../lib/shapes/index-source.js';
import segmentSource from '../../../../../lib/shapes/segment-source.js';
import type SourceSegment from '../../../../../lib/shapes/types/source-segment.js';
import skim from '../../../../../lib/skimming/skim.js';
import type {
	SexpPath,
	SpansByPath,
} from '../../../../../lib/skimming/types.js';
import lightSource from '../light-source.js';
import type LitSegment from '../types/lit-segment.js';

// `(f x (g y)) z`: `(g y)` is `$.0.2`, spanning offsets 5 to 10.
const SOURCE = '(f x (g y)) z';

function factsOf(source: string): {
	segments: ReadonlyArray<SourceSegment>;
	spans: SpansByPath;
} {
	const result = skim(source);
	const index = indexSource(source, result.tree, result.spans);
	return {
		segments: segmentSource(source, index, result.failures),
		spans: result.spans,
	};
}

const { segments: SEGMENTS, spans: SPANS } = factsOf(SOURCE);

const NONE = { hovered: null, selected: null, focus: null };

function textsWhere(
	lit: ReadonlyArray<LitSegment>,
	fact: 'lit' | 'exact' | 'outside',
): string {
	return lit
		.filter((segment) => segment[fact])
		.map((segment) => segment.text)
		.join('');
}

// A hand-cut segment, for rules the reader's own cuts never reach.
function segment(
	start: number,
	end: number,
	path: SexpPath | null,
): SourceSegment {
	return {
		start,
		end,
		text: 'x'.repeat(end - start),
		path,
		residue: 'sexp',
		broken: false,
	};
}

function span(start: number, end: number): NonNullable<SpansByPath[string]> {
	return {
		start,
		end,
		startPosition: { line: 1, column: start },
		endPosition: { line: 1, column: end },
	};
}

describe('lightSource', () => {
	describe('zero', () => {
		it('no segments, none lit', () => {
			expect(lightSource([], SPANS, { ...NONE, hovered: '$.0' })).toEqual([]);
		});

		it('nothing pointed at and no focus: every fact false', () => {
			const lit = lightSource(SEGMENTS, SPANS, NONE);
			expect(lit.some((s) => s.lit || s.exact || s.outside)).toBe(false);
		});
	});

	describe('one', () => {
		it('the hovered node lights the text inside its span', () => {
			const lit = lightSource(SEGMENTS, SPANS, { ...NONE, hovered: '$.0.2' });
			expect(textsWhere(lit, 'lit')).toBe('(g y)');
		});

		it('another hovered node lights its own text, not a fixed one', () => {
			const lit = lightSource(SEGMENTS, SPANS, { ...NONE, hovered: '$.1' });
			expect(textsWhere(lit, 'lit')).toBe('z');
		});

		it('exact is the text the lit node owns itself, not its children’s', () => {
			const lit = lightSource(SEGMENTS, SPANS, { ...NONE, hovered: '$.0.2' });
			expect(textsWhere(lit, 'exact')).toBe('( )');
		});

		it('a lit leaf is lit and exact', () => {
			const lit = lightSource(SEGMENTS, SPANS, { ...NONE, hovered: '$.0.1' });
			expect(textsWhere(lit, 'lit')).toBe('x');
			expect(textsWhere(lit, 'exact')).toBe('x');
		});

		it('the selected node lights where nothing is hovered', () => {
			const lit = lightSource(SEGMENTS, SPANS, { ...NONE, selected: '$.0.2' });
			expect(textsWhere(lit, 'lit')).toBe('(g y)');
		});

		it('the hovered node wins over the selected one', () => {
			const lit = lightSource(SEGMENTS, SPANS, {
				...NONE,
				hovered: '$.1',
				selected: '$.0.2',
			});
			expect(textsWhere(lit, 'lit')).toBe('z');
		});

		it('a focus marks every segment outside its span, unowned text included', () => {
			const lit = lightSource(SEGMENTS, SPANS, { ...NONE, focus: '$.0.2' });
			expect(textsWhere(lit, 'outside')).toBe('(f x ) z');
		});

		it('a focus lights nothing', () => {
			const lit = lightSource(SEGMENTS, SPANS, { ...NONE, focus: '$.0.2' });
			expect(textsWhere(lit, 'lit')).toBe('');
		});

		it('lit and outside are independent: a lit node outside the focus is both', () => {
			const lit = lightSource(SEGMENTS, SPANS, {
				hovered: '$.1',
				selected: null,
				focus: '$.0.2',
			});
			const z = lit.find((s) => s.text === 'z');
			expect(z).toMatchObject({ lit: true, exact: true, outside: true });
		});
	});

	describe('many', () => {
		it('every segment is kept, in order, its own fields unchanged', () => {
			const lit = lightSource(SEGMENTS, SPANS, {
				hovered: '$.0',
				selected: null,
				focus: '$.0.2',
			});
			expect(
				lit.map(({ lit: _l, exact: _e, outside: _o, ...rest }) => rest),
			).toEqual(SEGMENTS);
		});

		it('the whole first form lit: every segment of it lit, only its brackets and spaces exact', () => {
			const lit = lightSource(SEGMENTS, SPANS, { ...NONE, hovered: '$.0' });
			expect(textsWhere(lit, 'lit')).toBe('(f x (g y))');
			expect(textsWhere(lit, 'exact')).toBe('(  )');
		});
	});

	describe('boundaries', () => {
		const SPANS_BY_HAND: SpansByPath = { '$.0': span(2, 5) };

		it('a segment flush with both ends of the span lies inside it', () => {
			const lit = lightSource([segment(2, 5, '$.0.1')], SPANS_BY_HAND, {
				...NONE,
				hovered: '$.0',
			});
			expect(lit[0]?.lit).toBe(true);
		});

		it('a segment starting one before the span does not', () => {
			const lit = lightSource([segment(1, 5, '$.0')], SPANS_BY_HAND, {
				...NONE,
				hovered: '$.0',
			});
			expect(lit[0]).toMatchObject({ lit: false, exact: false });
		});

		it('a segment ending one past the span does not', () => {
			const lit = lightSource([segment(2, 6, '$.0')], SPANS_BY_HAND, {
				...NONE,
				hovered: '$.0',
			});
			expect(lit[0]).toMatchObject({ lit: false, exact: false });
		});

		it('containment, not a path prefix: `$.0`’s owner string never decides', () => {
			const spans: SpansByPath = { '$.1': span(0, 2), '$.10': span(4, 6) };
			const lit = lightSource([segment(4, 6, '$.10')], spans, {
				...NONE,
				hovered: '$.1',
			});
			expect(lit[0]?.lit).toBe(false);
		});

		it('exact needs lit: an owner named but lying outside the span is not exact', () => {
			const lit = lightSource([segment(6, 8, '$.0')], SPANS_BY_HAND, {
				...NONE,
				hovered: '$.0',
			});
			expect(lit[0]).toMatchObject({ lit: false, exact: false });
		});

		it('a segment flush with the focus span is not outside; one past it is', () => {
			const lit = lightSource(
				[segment(2, 5, '$.0'), segment(5, 6, null)],
				SPANS_BY_HAND,
				{ ...NONE, focus: '$.0' },
			);
			expect(lit.map((s) => s.outside)).toEqual([false, true]);
		});
	});

	describe('interfaces: a path that names no node', () => {
		it.each(['$.7', '$.0.', '$', 'constructor', 'toString', '__proto__'])(
			'a hovered %j lights nothing',
			(path) => {
				const lit = lightSource(SEGMENTS, SPANS, { ...NONE, hovered: path });
				expect(lit.some((s) => s.lit || s.exact)).toBe(false);
			},
		);

		it('a hovered path that names no node hides the selection: it is still the lit node', () => {
			const lit = lightSource(SEGMENTS, SPANS, {
				...NONE,
				hovered: '$.7',
				selected: '$.0.2',
			});
			expect(textsWhere(lit, 'lit')).toBe('');
		});

		it.each(['$.7', 'constructor', 'hasOwnProperty'])(
			'a focus %j marks nothing outside',
			(path) => {
				const lit = lightSource(SEGMENTS, SPANS, { ...NONE, focus: path });
				expect(lit.some((s) => s.outside)).toBe(false);
			},
		);

		it('an inherited key of a plain-object spans names no node either', () => {
			const lit = lightSource(
				[segment(2, 5, '$.0')],
				{ '$.0': span(2, 5) },
				{
					hovered: 'constructor',
					selected: null,
					focus: 'constructor',
				},
			);
			expect(lit[0]).toMatchObject({
				lit: false,
				exact: false,
				outside: false,
			});
		});

		it('nothing pointed at names no node, even beside a span keyed "null"', () => {
			const lit = lightSource(
				[segment(2, 5, null)],
				{ null: span(2, 5) },
				NONE,
			);
			expect(lit[0]).toMatchObject({
				lit: false,
				exact: false,
				outside: false,
			});
		});
	});

	describe('exceptions and purity', () => {
		it('the array and each lit segment are frozen; the input is not', () => {
			const input = [segment(2, 5, '$.0')];
			const lit = lightSource(input, { '$.0': span(2, 5) }, NONE);
			expect(Object.isFrozen(lit)).toBe(true);
			expect(Object.isFrozen(lit[0])).toBe(true);
			expect(Object.isFrozen(input)).toBe(false);
			expect(Object.isFrozen(input[0])).toBe(false);
			expect(input[0]).not.toHaveProperty('lit');
		});
	});
});
