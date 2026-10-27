import { describe, expect, it } from 'vitest';

import skim from '../../skimming/skim.js';
import type { Sexp } from '../../skimming/types.js';
import collectLeaves from '../collect-leaves.js';
import expandBody from '../expand-body.js';
import projectPieces from '../project-pieces.js';
import type Piece from '../types/piece.js';
import type WalkContext from '../types/walk-context.js';

/*
 * WHY the stand-in walk: `expandCode` is the design's parameter seam (the walk
 * is passed in so no file imports it back). This stand-in wraps whatever it is
 * given in a `(CODE …)` branch, so a test sees exactly what reached the walk.
 */
function markCode(piece: Piece): Piece {
	return {
		kind: 'built',
		items: [
			{ kind: 'minted', text: 'CODE', origin: { from: '$.9', rule: 'let' } },
			piece,
		],
		origin: { from: '$.9', rule: 'let' },
	};
}

function sameCode(piece: Piece): Piece {
	return piece;
}

function markUnlessLeafA(piece: Piece): Piece {
	return piece.kind === 'copied' && piece.sexp === 'a'
		? piece
		: markCode(piece);
}

function markIfNoScanContext(piece: Piece, context: WalkContext): Piece {
	return context === NO_SCAN ? markCode(piece) : piece;
}

/** The body of `(lambda () form …)` skimmed, each form copied at `$.0.<i>`. */
function bodyOf(source: string): readonly Piece[] {
	const lambda = skim(`(lambda () ${source})`).tree[0] ?? [];

	return (lambda as readonly Sexp[]).slice(2).map(
		(sexp, index): Piece => ({
			kind: 'copied',
			sexp,
			from: `$.0.${index + 2}`,
			flag: null,
		}),
	);
}

const NO_SCAN: WalkContext = { avoid: collectLeaves([]), forms: {} };
const SCAN: WalkContext = {
	avoid: collectLeaves([]),
	forms: Object.assign(Object.create(null), { 'scan-out': true }),
};

describe('expandBody', () => {
	describe('scan-out not admitted: each form handed to expandCode, in order', () => {
		it.each([
			[
				'a b',
				[
					['CODE', 'a'],
					['CODE', 'b'],
				],
			],
			[
				'(define y 2) (g y)',
				[
					['CODE', ['define', 'y', '2']],
					['CODE', ['g', 'y']],
				],
			],
		])('%s → %o', (source, tree) => {
			expect(
				projectPieces(expandBody(bodyOf(source), '$.0', NO_SCAN, markCode))
					.tree,
			).toStrictEqual(tree);
		});
	});

	describe('the context handed in is the context handed on', () => {
		it('each form is handed to expandCode with the very context given', () => {
			expect(
				projectPieces(
					expandBody(bodyOf('a b'), '$.0', NO_SCAN, markIfNoScanContext),
				).tree,
			).toStrictEqual([
				['CODE', 'a'],
				['CODE', 'b'],
			]);
		});
	});

	describe('scan-out admitted: leading definitions scanned out (R7RS § 5.3.2)', () => {
		it.each([
			['(define y 2) (g y)', [['CODE', ['letrec*', [['y', '2']], ['g', 'y']]]]],
			[
				'(define y 2) (define (h z) z) (h y)',
				[
					[
						'CODE',
						[
							'letrec*',
							[
								['y', '2'],
								['h', ['lambda', ['z'], 'z']],
							],
							['h', 'y'],
						],
					],
				],
			],
		])('%s → %o', (source, tree) => {
			expect(
				projectPieces(expandBody(bodyOf(source), '$.0', SCAN, markCode)).tree,
			).toStrictEqual(tree);
		});

		it('what the scan introduces carries the from it was given, rule scan-out', () => {
			expect(
				projectPieces(
					expandBody(bodyOf('(define y 2) (g y)'), '$.7', SCAN, markCode),
				).provenance['$.0.1'],
			).toStrictEqual({ from: '$.7', rule: 'scan-out' });
		});
	});

	describe('scan-out admitted, nothing to scan: each form handed on', () => {
		it.each([
			[
				'a b',
				[
					['CODE', 'a'],
					['CODE', 'b'],
				],
			],
			[
				'(define x) x',
				[
					['CODE', ['define', 'x']],
					['CODE', 'x'],
				],
			],
			[
				'(define-values (a) 1) a',
				[
					['CODE', ['define-values', ['a'], '1']],
					['CODE', 'a'],
				],
			],
			[
				'(begin (define x 1)) x',
				[
					['CODE', ['begin', ['define', 'x', '1']]],
					['CODE', 'x'],
				],
			],
		])('%s → %o', (source, tree) => {
			expect(
				projectPieces(expandBody(bodyOf(source), '$.0', SCAN, markCode)).tree,
			).toStrictEqual(tree);
		});

		it('an inherited scan-out key does not admit the scan (own key only)', () => {
			expect(
				projectPieces(
					expandBody(
						bodyOf('(define y 2) (g y)'),
						'$.0',
						{
							avoid: collectLeaves([]),
							forms: Object.create({ 'scan-out': true }),
						},
						markCode,
					),
				).tree,
			).toStrictEqual([
				['CODE', ['define', 'y', '2']],
				['CODE', ['g', 'y']],
			]);
		});
	});

	describe('what comes back', () => {
		it('scan-out not admitted, forms handed back unchanged → the given array', () => {
			const body = bodyOf('(define y 2) (g y)');

			expect(expandBody(body, '$.0', NO_SCAN, sameCode)).toBe(body);
		});

		it('scan-out admitted, nothing to scan, forms unchanged → the given array', () => {
			const body = bodyOf('a b');

			expect(expandBody(body, '$.0', SCAN, sameCode)).toBe(body);
		});

		it('a changed body → a new array', () => {
			const body = bodyOf('a b');

			expect(expandBody(body, '$.0', NO_SCAN, markCode)).not.toBe(body);
		});

		it('one form changed and another handed back as it was → a new array', () => {
			const body = bodyOf('a b');

			expect(expandBody(body, '$.0', NO_SCAN, markUnlessLeafA)).not.toBe(body);
		});

		it('a scanned body whose one form is handed back as the first piece it was given → a new array', () => {
			const body = bodyOf('(define y 2) y');
			const [first] = body;

			expect(expandBody(body, '$.0', SCAN, () => first)).not.toBe(body);
		});

		it('a changed body → a frozen array', () => {
			expect(
				Object.isFrozen(expandBody(bodyOf('a b'), '$.0', NO_SCAN, markCode)),
			).toBe(true);
		});

		it('a scanned body, forms handed back unchanged → a new frozen array of one', () => {
			const result = expandBody(
				bodyOf('(define y 2) y'),
				'$.0',
				SCAN,
				sameCode,
			);

			expect([Object.isFrozen(result), result.length]).toStrictEqual([true, 1]);
		});
	});

	describe('nothing handed in is frozen or mutated', () => {
		it('a hand-built unfrozen body: the array and a piece sexp stay unfrozen', () => {
			const sexp = ['define', 'y', ['f', '1']];
			const body: Piece[] = [
				{ kind: 'copied', sexp, from: '$.0.2', flag: null },
				{ kind: 'copied', sexp: 'y', from: '$.0.3', flag: null },
			];
			expandBody(body, '$.0', SCAN, markCode);

			expect([
				Object.isFrozen(body),
				Object.isFrozen(body[0]),
				Object.isFrozen(sexp),
				Object.isFrozen(sexp[2]),
			]).toStrictEqual([false, false, false, false]);
		});

		it('a hand-built unfrozen body handed back as the given array stays unfrozen', () => {
			const body: Piece[] = [
				{ kind: 'copied', sexp: 'a', from: '$.0.2', flag: null },
			];

			expect([
				expandBody(body, '$.0', NO_SCAN, sameCode) === body,
				Object.isFrozen(body),
			]).toStrictEqual([true, false]);
		});

		it('a hand-built unfrozen body is not mutated', () => {
			const body: Piece[] = [
				{
					kind: 'copied',
					sexp: ['define', 'y', '2'],
					from: '$.0.2',
					flag: null,
				},
				{ kind: 'copied', sexp: 'y', from: '$.0.3', flag: null },
			];
			expandBody(body, '$.0', SCAN, markCode);

			expect(body).toStrictEqual([
				{
					kind: 'copied',
					sexp: ['define', 'y', '2'],
					from: '$.0.2',
					flag: null,
				},
				{ kind: 'copied', sexp: 'y', from: '$.0.3', flag: null },
			]);
		});
	});
});
