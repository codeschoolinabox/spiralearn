import { describe, expect, it } from 'vitest';

import skim from '../../../lib/skimming/skim.js';
import type { SkimResult } from '../../../lib/skimming/types.js';
import markFailures from '../mark-failures.js';

type SourceSpan = SkimResult['failures'][number]['span'];

const wrongAt = (path: string) => ({
	as: 'wrong',
	target: { kind: 'at', path },
});

const span = (start: number, end: number): SourceSpan => ({
	start,
	end,
	startPosition: { line: 1, column: start },
	endPosition: { line: 1, column: end },
});

describe.skip('markFailures', () => {
	describe('Zero — nothing failed', () => {
		it('marks nothing for a program read whole', () => {
			expect(markFailures(skim('(define (square x) (* x x))'))).toEqual([]);
		});

		it('marks nothing for an empty program', () => {
			expect(markFailures(skim(''))).toEqual([]);
		});
	});

	describe('One — the innermost part over one failure', () => {
		it('an unclosed form marks the form its open bracket begins', () => {
			expect(markFailures(skim('(define (square x) (* x x)'))).toEqual([
				wrongAt('$.0'),
			]);
		});

		it('a bad escape marks the string leaf that holds it', () => {
			expect(markFailures(skim('(a "b\\qc")'))).toEqual([wrongAt('$.0.1')]);
		});

		it('a dangling quote marks the form it dangles in', () => {
			expect(markFailures(skim("(a ')"))).toEqual([wrongAt('$.0')]);
		});

		it('an unreadable token marks the form around it', () => {
			expect(markFailures(skim('(a #x1F)'))).toEqual([wrongAt('$.0')]);
		});

		it('a mismatched close marks the form it closes', () => {
			expect(markFailures(skim('(a]'))).toEqual([wrongAt('$.0')]);
		});

		it('marks a nested form, not its parent', () => {
			expect(markFailures(skim('(a (b #x1F) c)'))).toEqual([wrongAt('$.0.1')]);
		});
	});

	describe('Boundary — a failure no part contains', () => {
		it.each([
			['a close after the last form', '(a))'],
			['a close before the first form', ')(a)'],
		])('marks nothing for %s', (_label, source) => {
			expect(markFailures(skim(source))).toEqual([]);
		});

		it('marks nothing for a string past where its form stopped', () => {
			// The form spans `(a` only: its unclosed open bracket is marked, the
			// unterminated string after it is not.
			expect(markFailures(skim('(a "bc'))).toEqual([wrongAt('$.0')]);
		});

		it('marks nothing for a failure with no width', () => {
			const result: SkimResult = {
				ok: false,
				tree: [['a']],
				spans: { '$.0': span(0, 3), '$.0.0': span(1, 2) },
				failures: [{ cause: 'unclosed-list', span: span(1, 1) }],
			};
			expect(markFailures(result)).toEqual([]);
		});

		it('a failure exactly as wide as a leaf marks the leaf', () => {
			const result: SkimResult = {
				ok: false,
				tree: [['a', 'b']],
				spans: { '$.0': span(0, 5), '$.0.0': span(1, 2), '$.0.1': span(3, 4) },
				failures: [{ cause: 'unreadable-token', span: span(3, 4) }],
			};
			expect(markFailures(result)).toEqual([wrongAt('$.0.1')]);
		});

		it('a failure across two leaves marks the form holding both', () => {
			const result: SkimResult = {
				ok: false,
				tree: [['a', 'b']],
				spans: { '$.0': span(0, 5), '$.0.0': span(1, 2), '$.0.1': span(3, 4) },
				failures: [{ cause: 'unreadable-token', span: span(1, 4) }],
			};
			expect(markFailures(result)).toEqual([wrongAt('$.0')]);
		});

		it('of two equally deep parts over it, marks the first walked', () => {
			const result: SkimResult = {
				ok: false,
				tree: [['a', 'b']],
				spans: { '$.0': span(0, 5), '$.0.0': span(1, 4), '$.0.1': span(1, 4) },
				failures: [{ cause: 'unreadable-token', span: span(2, 3) }],
			};
			expect(markFailures(result)).toEqual([wrongAt('$.0.0')]);
		});

		it('a sexp with no span is never a part', () => {
			const result: SkimResult = {
				ok: false,
				tree: [['a', 'b']],
				spans: { '$.0': span(0, 5), '$.0.0': span(1, 2) },
				failures: [{ cause: 'unreadable-token', span: span(3, 4) }],
			};
			expect(markFailures(result)).toEqual([wrongAt('$.0')]);
		});
	});

	describe('Many — several failures', () => {
		it('marks each failure’s part, in the failures’ order', () => {
			expect(markFailures(skim('(a b) )  (c'))).toEqual([wrongAt('$.1')]);
			expect(markFailures(skim('(a #x1F) (b "\\q")'))).toEqual([
				wrongAt('$.0'),
				wrongAt('$.1.1'),
			]);
		});

		it('marks a part several failures land in once', () => {
			expect(markFailures(skim('(a #x1F #x2F)'))).toEqual([wrongAt('$.0')]);
		});

		it('keeps the order in which parts were first marked', () => {
			const result: SkimResult = {
				ok: false,
				tree: [['a', 'b']],
				spans: { '$.0': span(0, 5), '$.0.0': span(1, 2), '$.0.1': span(3, 4) },
				failures: [
					{ cause: 'unreadable-token', span: span(3, 4) },
					{ cause: 'unreadable-token', span: span(1, 2) },
					{ cause: 'unreadable-token', span: span(3, 4) },
				],
			};
			expect(markFailures(result)).toEqual([
				wrongAt('$.0.1'),
				wrongAt('$.0.0'),
			]);
		});
	});

	describe('Interface — the marks returned', () => {
		it('freezes the array, each mark and each target', () => {
			const marks = markFailures(skim('(a #x1F)'));
			expect(Object.isFrozen(marks)).toBe(true);
			expect(marks.every((mark) => Object.isFrozen(mark))).toBe(true);
			expect(marks.every((mark) => Object.isFrozen(mark.target))).toBe(true);
		});

		it('returns a fresh frozen array for no failures', () => {
			const marks = markFailures(skim('(a)'));
			expect(Object.isFrozen(marks)).toBe(true);
		});
	});
});
