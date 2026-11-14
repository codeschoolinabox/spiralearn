import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import sexpAt from '../../../lib/shapes/sexp-at.js';
import walkSexps from '../../../lib/shapes/walk-sexps.js';
import skim from '../../../lib/skimming/skim.js';
import type { SkimResult } from '../../../lib/skimming/types.js';
import type Annotation from '../../components/drawings/types/annotation.js';
import markFailures from '../mark-failures.js';

// Sources rich in brackets, quotes and bad tokens, so most of them fail.
const sources = () =>
	fc.oneof(
		fc.string({ unit: 'binary', maxLength: 30 }),
		fc
			.array(
				fc.constantFrom(
					'(',
					')',
					'[',
					']',
					' ',
					'a',
					'"',
					'\\q',
					"'",
					'#x',
					'#|',
					'.',
				),
				{ maxLength: 16 },
			)
			.map((pieces) => pieces.join('')),
	);

function partsContaining(
	result: SkimResult,
	start: number,
	end: number,
): Array<{ path: string; depth: number }> {
	const found: Array<{ path: string; depth: number }> = [];
	walkSexps(result.tree, (_sexp, path, depth) => {
		const spanOf = result.spans[path];
		if (spanOf !== undefined && spanOf.start <= start && end <= spanOf.end) {
			found.push({ path, depth });
		}
	});
	return found;
}

// Programs that always read whole.
const wholeSources = () =>
	fc
		.array(fc.constantFrom('a', 'b1', ' ', '(x)', '(f (g y))', "'z", '()'), {
			maxLength: 8,
		})
		.map((pieces) => pieces.join(' '));

function pathOf(mark: Annotation): string {
	return mark.target.kind === 'at' ? mark.target.path : '';
}

// The oracle: each failure with width, its innermost part over it.
function innermostParts(result: SkimResult): Set<string> {
	return new Set(
		result.failures
			.filter((failure) => failure.span.end > failure.span.start)
			.flatMap((failure) => {
				const over = partsContaining(
					result,
					failure.span.start,
					failure.span.end,
				);
				const deepest = Math.max(...over.map((part) => part.depth));
				return over
					.filter((part) => part.depth === deepest)
					.slice(0, 1)
					.map((part) => part.path);
			}),
	);
}

describe.skip('markFailures — properties', () => {
	it('every mark is a wrong mark', () => {
		fc.assert(
			fc.property(sources(), (source) => {
				expect(
					markFailures(skim(source)).filter((mark) => mark.as !== 'wrong'),
				).toEqual([]);
			}),
		);
	});

	it('every mark is at a part of the tree', () => {
		fc.assert(
			fc.property(sources(), (source) => {
				const result = skim(source);
				expect(
					markFailures(result)
						.map((mark) => sexpAt(result.tree, pathOf(mark)))
						.includes(undefined),
				).toBe(false);
			}),
		);
	});

	it('marks each part once', () => {
		fc.assert(
			fc.property(sources(), (source) => {
				const paths = markFailures(skim(source)).map((mark) => pathOf(mark));
				expect(new Set(paths).size).toBe(paths.length);
			}),
		);
	});

	it('a program read whole is marked nowhere', () => {
		fc.assert(
			fc.property(wholeSources(), (source) => {
				fc.pre(skim(source).ok);
				expect(markFailures(skim(source))).toEqual([]);
			}),
		);
	});

	it('the parts marked are exactly the innermost parts over the failures', () => {
		fc.assert(
			fc.property(sources(), (source) => {
				const result = skim(source);
				expect(
					new Set(markFailures(result).map((mark) => pathOf(mark))),
				).toEqual(innermostParts(result));
			}),
		);
	});
});
