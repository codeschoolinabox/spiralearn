import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import sexpAt from '../../../lib/shapes/sexp-at.js';
import walkSexps from '../../../lib/shapes/walk-sexps.js';
import skim from '../../../lib/skimming/skim.js';
import type { SkimResult } from '../../../lib/skimming/types.js';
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

describe.skip('markFailures — properties', () => {
	it('every mark is a wrong mark at a part of the tree, each part once', () => {
		fc.assert(
			fc.property(sources(), (source) => {
				const result = skim(source);
				const marks = markFailures(result);
				const paths = marks.map((mark) =>
					mark.target.kind === 'at' ? mark.target.path : '',
				);
				expect(marks.every((mark) => mark.as === 'wrong')).toBe(true);
				expect(
					paths.every((path) => sexpAt(result.tree, path) !== undefined),
				).toBe(true);
				expect(new Set(paths).size).toBe(paths.length);
			}),
		);
	});

	it('a program read whole is marked nowhere', () => {
		fc.assert(
			fc.property(sources(), (source) => {
				const result = skim(source);
				if (result.ok) expect(markFailures(result)).toEqual([]);
			}),
		);
	});

	it('each failure with width and a part over it marks that part’s deepest', () => {
		fc.assert(
			fc.property(sources(), (source) => {
				const result = skim(source);
				const marked = new Set(
					markFailures(result).map((mark) =>
						mark.target.kind === 'at' ? mark.target.path : '',
					),
				);
				for (const failure of result.failures) {
					if (failure.span.end <= failure.span.start) continue;
					const over = partsContaining(
						result,
						failure.span.start,
						failure.span.end,
					);
					if (over.length === 0) continue;
					const deepest = Math.max(...over.map((part) => part.depth));
					const innermost = over.find((part) => part.depth === deepest);
					expect(marked.has(innermost?.path ?? '')).toBe(true);
				}
			}),
		);
	});

	it('the parts marked are exactly the innermost parts over the failures', () => {
		fc.assert(
			fc.property(sources(), (source) => {
				const result = skim(source);
				const marked = markFailures(result).map((mark) =>
					mark.target.kind === 'at' ? mark.target.path : '',
				);
				const expected = new Set<string>();
				for (const failure of result.failures) {
					if (failure.span.end <= failure.span.start) continue;
					const over = partsContaining(
						result,
						failure.span.start,
						failure.span.end,
					);
					if (over.length === 0) continue;
					const deepest = Math.max(...over.map((part) => part.depth));
					const innermost = over.find((part) => part.depth === deepest);
					expected.add(innermost?.path ?? '');
				}
				expect(new Set(marked)).toEqual(expected);
			}),
		);
	});
});
