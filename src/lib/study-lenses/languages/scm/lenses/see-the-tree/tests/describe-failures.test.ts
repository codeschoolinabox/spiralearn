import { describe, expect, it } from 'vitest';

import skim from '../../../lib/skimming/skim.js';
import type { SkimResult } from '../../../lib/skimming/types.js';
import describeFailures from '../describe-failures.js';

type SourceFailure = SkimResult['failures'][number];

const failure = (
	cause: SourceFailure['cause'],
	line: number,
	column: number,
): SourceFailure => ({
	cause,
	span: {
		start: 0,
		end: 1,
		startPosition: { line, column },
		endPosition: { line, column: column + 1 },
	},
});

const ONE =
	'This program could not be read whole — the reader found a problem in 1 place. The picture shows what it could read.';

describe.skip('describeFailures', () => {
	describe('Zero — nothing failed', () => {
		it('gives no message', () => {
			expect(describeFailures([])).toBeNull();
		});

		it('gives no message for a program read whole', () => {
			expect(
				describeFailures(skim('(define (square x) (* x x))').failures),
			).toBeNull();
		});
	});

	describe('One — one failure', () => {
		it('says the program could not be read whole, and where', () => {
			expect(
				describeFailures(skim('(define (square x) (* x x)').failures),
			).toEqual({
				tone: 'neutral',
				message: ONE,
				detail: 'line 1, column 1: a bracket opened here is never closed',
			});
		});

		it('counts columns from 1 and lines as given', () => {
			expect(
				describeFailures([failure('unexpected-close', 3, 4)])?.detail,
			).toBe('line 3, column 5: a closing bracket with no open one to close');
		});
	});

	describe('Many — several failures', () => {
		it('counts them and lists each on its own line, in order', () => {
			expect(describeFailures(skim('(a b) )  (c').failures)).toEqual({
				tone: 'neutral',
				message:
					'This program could not be read whole — the reader found a problem in 2 places. The picture shows what it could read.',
				detail:
					'line 1, column 7: a closing bracket with no open one to close\n' +
					'line 1, column 10: a bracket opened here is never closed',
			});
		});
	});

	describe('Boundary — every cause has its note', () => {
		it.each([
			['unclosed-list', 'a bracket opened here is never closed'],
			['unexpected-close', 'a closing bracket with no open one to close'],
			[
				'delimiter-mismatch',
				'opened with one kind of bracket and closed with another',
			],
			['unterminated-string', 'a " opens text that never closes'],
			[
				'invalid-escape',
				'a \\ in text starts an escape the reader does not know',
			],
			[
				'unterminated-block-comment',
				'a #| opens a comment that never reaches |#',
			],
			['dangling-prefix', "a mark like ' or #; has nothing after it"],
			['misplaced-dot', 'a dot stands where no pair can be built'],
			['unreadable-token', 'these characters spell nothing the reader knows'],
		] as const)('%s', (cause, note) => {
			expect(describeFailures([failure(cause, 1, 0)])?.detail).toBe(
				`line 1, column 1: ${note}`,
			);
		});
	});

	describe('Interface — the record returned', () => {
		it('is frozen, with exactly three keys', () => {
			const feedback = describeFailures([failure('unclosed-list', 1, 0)]);
			expect(Object.isFrozen(feedback)).toBe(true);
			expect(
				Object.keys(feedback ?? {}).toSorted((a, b) => a.localeCompare(b)),
			).toEqual(['detail', 'message', 'tone']);
		});

		it('names no cause by its machine name', () => {
			const feedback = describeFailures(skim('(a "b\\q" #x1F').failures);
			expect(`${feedback?.message}\n${feedback?.detail}`).not.toMatch(
				/unclosed-list|invalid-escape|unreadable-token|\$/u,
			);
		});
	});
});
