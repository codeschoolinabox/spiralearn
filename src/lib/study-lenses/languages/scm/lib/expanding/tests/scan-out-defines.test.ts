import { describe, expect, it } from 'vitest';

import skim from '../../skimming/skim.js';
import projectPieces from '../project-pieces.js';
import scanOutDefines from '../scan-out-defines.js';
import type Piece from '../types/piece.js';

describe('scanOutDefines', () => {
	describe('the equivalence (R7RS § 5.3.2)', () => {
		it.each([
			['(define y 2) y', [['letrec*', [['y', '2']], 'y']]],
			[
				'(define y 2) (define (g z) z) (g y)',
				[
					[
						'letrec*',
						[
							['y', '2'],
							['g', ['lambda', ['z'], 'z']],
						],
						['g', 'y'],
					],
				],
			],
			[
				'(define (h . r) r) (h 1) 2',
				[['letrec*', [['h', ['lambda', 'r', 'r']]], ['h', '1'], '2']],
			],
			[
				'(define (h a . r) r) (h 1)',
				[['letrec*', [['h', ['lambda', ['a', '.', 'r'], 'r']]], ['h', '1']]],
			],
			[
				'(define (g) (define k 1) k) (g)',
				[
					[
						'letrec*',
						[['g', ['lambda', [], ['define', 'k', '1'], 'k']]],
						['g'],
					],
				],
			],
		])('%s → one letrec*', (source, tree) => {
			expect(
				projectPieces(
					scanOutDefines(
						skim(source).tree.map(
							(sexp, index): Piece => ({
								kind: 'copied',
								sexp,
								from: `$.0.${index + 2}`,
								flag: null,
							}),
						),
						'$.0',
					),
				).tree,
			).toStrictEqual(tree);
		});
	});

	describe('provenance of [(define y 2) y] owned by $.0', () => {
		it.each([
			['$.0', { from: '$.0', rule: 'scan-out' }],
			['$.0.0', { from: '$.0', rule: 'scan-out' }],
			['$.0.1', { from: '$.0', rule: 'scan-out' }],
			['$.0.1.0', { from: '$.0', rule: 'scan-out' }],
			['$.0.1.0.0', { from: '$.0.2.1', rule: null }],
			['$.0.1.0.1', { from: '$.0.2.2', rule: null }],
			['$.0.2', { from: '$.0.3', rule: null }],
		])('%s → %o', (path, origin) => {
			expect(
				projectPieces(
					scanOutDefines(
						skim('(define y 2) y').tree.map(
							(sexp, index): Piece => ({
								kind: 'copied',
								sexp,
								from: `$.0.${index + 2}`,
								flag: null,
							}),
						),
						'$.0',
					),
				).provenance[path],
			).toStrictEqual(origin);
		});

		it('the owner path is the from given, not a body path', () => {
			expect(
				projectPieces(
					scanOutDefines(
						skim('(define y 2) y').tree.map(
							(sexp, index): Piece => ({
								kind: 'copied',
								sexp,
								from: `$.7.${index + 2}`,
								flag: null,
							}),
						),
						'$.7.1',
					),
				).provenance['$.0'],
			).toStrictEqual({ from: '$.7.1', rule: 'scan-out' });
		});

		it('a desugared procedure definition introduces its lambda by scan-out', () => {
			expect(
				projectPieces(
					scanOutDefines(
						skim('(define (g z) z) (g 1)').tree.map(
							(sexp, index): Piece => ({
								kind: 'copied',
								sexp,
								from: `$.0.${index + 2}`,
								flag: null,
							}),
						),
						'$.0',
					),
				).provenance['$.0.1.0.1.0'],
			).toStrictEqual({ from: '$.0', rule: 'scan-out' });
		});
	});

	describe('when it changes nothing, it returns the given array', () => {
		it.each([
			['x'],
			['x y'],
			['(begin (define x 1)) x'],
			['(define x) y'],
			['(define x 1 2) y'],
			['(define (f)) y'],
			['(define y 2) (define-syntax s (syntax-rules ())) y'],
			['(define-record-type p (mk) p?) p'],
			['(define-values (a b) (values 1 2)) a'],
		])('%s → the same array', (source) => {
			const body = skim(source).tree.map(
				(sexp, index): Piece => ({
					kind: 'copied',
					sexp,
					from: `$.0.${index + 2}`,
					flag: null,
				}),
			);

			expect(scanOutDefines(body, '$.0')).toBe(body);
		});
	});

	describe('the result', () => {
		it('is a frozen array', () => {
			expect(
				Object.isFrozen(
					scanOutDefines(
						skim('(define y 2) y').tree.map(
							(sexp, index): Piece => ({
								kind: 'copied',
								sexp,
								from: `$.0.${index + 2}`,
								flag: null,
							}),
						),
						'$.0',
					),
				),
			).toBe(true);
		});
	});
});

describe('scanOutDefines — every definition is judged', () => {
	it.each([
		['(define y 2) (define x) y'],
		['(define x) (define y 2) y'],
		['(define y 2) (define-record-type p (mk) p?) p'],
		['(define y 2) (define-values (a b) (values 1 2)) a'],
	])('%s → the same array', (source) => {
		const body = skim(source).tree.map(
			(sexp, index): Piece => ({
				kind: 'copied',
				sexp,
				from: `$.0.${index + 2}`,
				flag: null,
			}),
		);

		expect(scanOutDefines(body, '$.0')).toBe(body);
	});
});

describe('scanOutDefines — the body handed in', () => {
	it('an unchanged body keeps its order and contents', () => {
		const body: Piece[] = [
			{ kind: 'copied', sexp: 'x', from: '$.0.2', flag: null },
			{ kind: 'copied', sexp: 'y', from: '$.0.3', flag: null },
		];
		const before = structuredClone(body);

		scanOutDefines(body, '$.0');

		expect(body).toStrictEqual(before);
	});

	it('an unchanged body is not frozen', () => {
		const body: Piece[] = [
			{ kind: 'copied', sexp: 'x', from: '$.0.2', flag: null },
		];

		scanOutDefines(body, '$.0');

		expect(Object.isFrozen(body)).toBe(false);
	});

	it('a scanned body is not frozen', () => {
		const body: Piece[] = skim('(define y 2) y').tree.map(
			(sexp, index): Piece => ({
				kind: 'copied',
				sexp,
				from: `$.0.${index + 2}`,
				flag: null,
			}),
		);

		scanOutDefines(body, '$.0');

		expect(Object.isFrozen(body)).toBe(false);
	});

	it('a scanned body keeps its pieces and sexps unfrozen and unflagged', () => {
		const definition = ['define', 'y', '2'];
		const application = ['g', 'y'];
		const body: Piece[] = [
			{ kind: 'copied', sexp: definition, from: '$.0.2', flag: null },
			{ kind: 'copied', sexp: application, from: '$.0.3', flag: null },
		];

		scanOutDefines(body, '$.0');

		expect(
			[...body, definition, application].map((value) => Object.isFrozen(value)),
		).toStrictEqual([false, false, false, false]);
		expect(
			body.map((piece) => ('flag' in piece ? piece.flag : 'x')),
		).toStrictEqual([null, null]);
		expect(definition).toStrictEqual(['define', 'y', '2']);
		expect(application).toStrictEqual(['g', 'y']);
	});
});

describe('scanOutDefines — two formals are a list, not a rest', () => {
	it('(define (g a b) a) (g 1 2) → lambda (a b)', () => {
		expect(
			projectPieces(
				scanOutDefines(
					skim('(define (g a b) a) (g 1 2)').tree.map(
						(sexp, index): Piece => ({
							kind: 'copied',
							sexp,
							from: `$.0.${index + 2}`,
							flag: null,
						}),
					),
					'$.0',
				),
			).tree,
		).toStrictEqual([
			['letrec*', [['g', ['lambda', ['a', 'b'], 'a']]], ['g', '1', '2']],
		]);
	});
});

describe('scanOutDefines — a form with no head is no definition', () => {
	it.each([['() x'], ['() (define y 2) y']])(
		'%s → the same array',
		(source) => {
			const body = skim(source).tree.map(
				(sexp, index): Piece => ({
					kind: 'copied',
					sexp,
					from: `$.0.${index + 2}`,
					flag: null,
				}),
			);

			expect(scanOutDefines(body, '$.0')).toBe(body);
		},
	);
});

describe('scanOutDefines — a body with no expression is no body', () => {
	it.each([['(define y 2)'], ['(define y 2) (define (g z) z)']])(
		'%s → the same array',
		(source) => {
			const body = skim(source).tree.map(
				(sexp, index): Piece => ({
					kind: 'copied',
					sexp,
					from: `$.0.${index + 2}`,
					flag: null,
				}),
			);

			expect(scanOutDefines(body, '$.0')).toBe(body);
		},
	);
});
