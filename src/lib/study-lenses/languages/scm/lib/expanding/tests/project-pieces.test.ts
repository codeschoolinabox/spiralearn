import { describe, expect, it } from 'vitest';

import skim from '../../skimming/skim.js';
import projectPieces from '../project-pieces.js';
import type Piece from '../types/piece.js';

describe('projectPieces', () => {
	describe('no pieces', () => {
		it('tree → []', () => {
			expect(projectPieces([]).tree).toStrictEqual([]);
		});

		it('provenance → no entries', () => {
			expect({ ...projectPieces([]).provenance }).toStrictEqual({});
		});

		it('flags → []', () => {
			expect(projectPieces([]).flags).toStrictEqual([]);
		});
	});

	describe('copied pieces', () => {
		it('one copied leaf x at $.0 → tree ["x"]', () => {
			expect(
				projectPieces([{ kind: 'copied', sexp: 'x', from: '$.0', flag: null }])
					.tree,
			).toStrictEqual(['x']);
		});

		it('(+ x (f 1)) at $.0 → the same tree', () => {
			expect(
				projectPieces([
					{
						kind: 'copied',
						sexp: skim('(+ x (f 1))').tree[0] ?? [],
						from: '$.0',
						flag: null,
					},
				]).tree,
			).toStrictEqual([['+', 'x', ['f', '1']]]);
		});

		it('(+ x (f 1)) at $.0 → provenance for every node, by its own path', () => {
			expect({
				...projectPieces([
					{
						kind: 'copied',
						sexp: skim('(+ x (f 1))').tree[0] ?? [],
						from: '$.0',
						flag: null,
					},
				]).provenance,
			}).toStrictEqual({
				'$.0': { from: '$.0', rule: null },
				'$.0.0': { from: '$.0.0', rule: null },
				'$.0.1': { from: '$.0.1', rule: null },
				'$.0.2': { from: '$.0.2', rule: null },
				'$.0.2.0': { from: '$.0.2.0', rule: null },
				'$.0.2.1': { from: '$.0.2.1', rule: null },
			});
		});

		it('a copied piece from $.4.2 projected at $.0 → its nodes come from under $.4.2', () => {
			expect(
				projectPieces([
					{ kind: 'copied', sexp: ['a', ['b']], from: '$.4.2', flag: null },
				]).provenance['$.0.1.0'],
			).toStrictEqual({ from: '$.4.2.1.0', rule: null });
		});

		it('the second piece is projected at $.1', () => {
			expect(
				projectPieces([
					{ kind: 'copied', sexp: 'a', from: '$.0', flag: null },
					{ kind: 'copied', sexp: 'b', from: '$.7', flag: null },
				]).provenance['$.1'],
			).toStrictEqual({ from: '$.7', rule: null });
		});

		it('a copied () → an empty branch with one provenance entry', () => {
			expect({
				...projectPieces([
					{ kind: 'copied', sexp: [], from: '$.0', flag: null },
				]).provenance,
			}).toStrictEqual({ '$.0': { from: '$.0', rule: null } });
		});

		it('leaves stay verbatim', () => {
			expect(
				projectPieces([
					{
						kind: 'copied',
						sexp: ['#t', '.', String.raw`"a\nb"`, 'λ'],
						from: '$.0',
						flag: null,
					},
				]).tree,
			).toStrictEqual([['#t', '.', String.raw`"a\nb"`, 'λ']]);
		});
	});

	describe('built and minted pieces', () => {
		it('((lambda (x) x) 1) as built/minted/copied pieces → its tree', () => {
			expect(
				projectPieces([
					{
						kind: 'built',
						items: [
							{
								kind: 'built',
								items: [
									{
										kind: 'minted',
										text: 'lambda',
										origin: { from: '$.0', rule: 'let' },
									},
									{
										kind: 'built',
										items: [
											{
												kind: 'copied',
												sexp: 'x',
												from: '$.0.1.0.0',
												flag: null,
											},
										],
										origin: { from: '$.0', rule: 'let' },
									},
									{ kind: 'copied', sexp: 'x', from: '$.0.2', flag: null },
								],
								origin: { from: '$.0', rule: 'let' },
							},
							{ kind: 'copied', sexp: '1', from: '$.0.1.0.1', flag: null },
						],
						origin: { from: '$.0', rule: 'let' },
					},
				]).tree,
			).toStrictEqual([[['lambda', ['x'], 'x'], '1']]);
		});

		it('the same pieces → provenance from each origin and copied path', () => {
			expect({
				...projectPieces([
					{
						kind: 'built',
						items: [
							{
								kind: 'built',
								items: [
									{
										kind: 'minted',
										text: 'lambda',
										origin: { from: '$.0', rule: 'let' },
									},
									{
										kind: 'built',
										items: [
											{
												kind: 'copied',
												sexp: 'x',
												from: '$.0.1.0.0',
												flag: null,
											},
										],
										origin: { from: '$.0', rule: 'let' },
									},
									{ kind: 'copied', sexp: 'x', from: '$.0.2', flag: null },
								],
								origin: { from: '$.0', rule: 'let' },
							},
							{ kind: 'copied', sexp: '1', from: '$.0.1.0.1', flag: null },
						],
						origin: { from: '$.0', rule: 'let' },
					},
				]).provenance,
			}).toStrictEqual({
				'$.0': { from: '$.0', rule: 'let' },
				'$.0.0': { from: '$.0', rule: 'let' },
				'$.0.0.0': { from: '$.0', rule: 'let' },
				'$.0.0.1': { from: '$.0', rule: 'let' },
				'$.0.0.1.0': { from: '$.0.1.0.0', rule: null },
				'$.0.0.2': { from: '$.0.2', rule: null },
				'$.0.1': { from: '$.0.1.0.1', rule: null },
			});
		});

		it('a built written branch with rule null keeps its own path', () => {
			expect(
				projectPieces([
					{
						kind: 'built',
						items: [
							{
								kind: 'minted',
								text: 'if',
								origin: { from: '$.0.1', rule: 'when' },
							},
						],
						origin: { from: '$.0', rule: null },
					},
				]).provenance['$.0'],
			).toStrictEqual({ from: '$.0', rule: null });
		});

		it('a minted leaf at the top → its text', () => {
			expect(
				projectPieces([
					{ kind: 'minted', text: '#t', origin: { from: '$.0', rule: 'and' } },
				]).tree,
			).toStrictEqual(['#t']);
		});
	});

	describe('flags', () => {
		it('an unknown form → one flag with its paths, head and reason', () => {
			expect(
				projectPieces([
					{ kind: 'copied', sexp: 'a', from: '$.0', flag: null },
					{
						kind: 'copied',
						sexp: skim('(delay (f x))').tree[0] ?? [],
						from: '$.1',
						flag: 'unknown-keyword',
					},
				]).flags,
			).toStrictEqual([
				{ path: '$.1', from: '$.1', head: 'delay', reason: 'unknown-keyword' },
			]);
		});

		it('a flagged piece moved by a rewrite → path is the output path, from the input path', () => {
			expect(
				projectPieces([
					{
						kind: 'built',
						items: [
							{
								kind: 'minted',
								text: 'if',
								origin: { from: '$.0', rule: 'when' },
							},
							{
								kind: 'copied',
								sexp: ['let', 'x'],
								from: '$.0.2',
								flag: 'malformed',
							},
						],
						origin: { from: '$.0', rule: 'when' },
					},
				]).flags,
			).toStrictEqual([
				{ path: '$.0.1', from: '$.0.2', head: 'let', reason: 'malformed' },
			]);
		});

		it('a flagged branch whose first item is a branch → head null', () => {
			expect(
				projectPieces([
					{
						kind: 'copied',
						sexp: [['f'], '.', 'x'],
						from: '$.0',
						flag: 'malformed',
					},
				]).flags[0]?.head,
			).toBeNull();
		});

		it('flagged built items at index 2 and 10 → flags $.0.2 then $.0.10', () => {
			expect(
				projectPieces([
					{
						kind: 'built',
						items: [
							{ kind: 'copied', sexp: 'f', from: '$.0.0', flag: null },
							{ kind: 'copied', sexp: 'a', from: '$.0.1', flag: null },
							{
								kind: 'copied',
								sexp: ['delay', 'x'],
								from: '$.0.2',
								flag: 'unknown-keyword',
							},
							{ kind: 'copied', sexp: 'b', from: '$.0.3', flag: null },
							{ kind: 'copied', sexp: 'c', from: '$.0.4', flag: null },
							{ kind: 'copied', sexp: 'd', from: '$.0.5', flag: null },
							{ kind: 'copied', sexp: 'e', from: '$.0.6', flag: null },
							{ kind: 'copied', sexp: 'g', from: '$.0.7', flag: null },
							{ kind: 'copied', sexp: 'h', from: '$.0.8', flag: null },
							{ kind: 'copied', sexp: 'i', from: '$.0.9', flag: null },
							{
								kind: 'copied',
								sexp: ['guard', 'y'],
								from: '$.0.10',
								flag: 'unknown-keyword',
							},
						],
						origin: { from: '$.0', rule: null },
					},
				]).flags.map((flag) => flag.path),
			).toStrictEqual(['$.0.2', '$.0.10']);
		});

		it('a flagged copied leaf → head null', () => {
			expect(
				projectPieces([
					{ kind: 'copied', sexp: '.', from: '$.0.2', flag: 'malformed' },
				]).flags[0]?.head,
			).toBeNull();
		});

		it('flags in output-path order: parent before child, left before right', () => {
			expect(
				projectPieces([
					{
						kind: 'built',
						items: [
							{
								kind: 'copied',
								sexp: ['delay', 'a'],
								from: '$.0.1',
								flag: 'unknown-keyword',
							},
							{
								kind: 'copied',
								sexp: ['let', 'y'],
								from: '$.0.2',
								flag: 'malformed',
							},
						],
						origin: { from: '$.0', rule: null },
					},
					{
						kind: 'copied',
						sexp: ['guard', 'b'],
						from: '$.1',
						flag: 'unknown-keyword',
					},
				]).flags.map((flag) => flag.path),
			).toStrictEqual(['$.0.0', '$.0.1', '$.1']);
		});

		it('the nodes under a flagged piece add no flag', () => {
			expect(
				projectPieces([
					{
						kind: 'copied',
						sexp:
							skim('(define-syntax s (syntax-rules () (delay x)))').tree[0] ??
							[],
						from: '$.0',
						flag: 'unknown-keyword',
					},
				]).flags,
			).toHaveLength(1);
		});
	});

	describe('sharing and freezing', () => {
		it('an empty built branch → an empty branch, not a leaf', () => {
			expect(
				projectPieces([
					{ kind: 'built', items: [], origin: { from: '$.0', rule: 'letrec' } },
				]).tree,
			).toStrictEqual([[]]);
		});

		it('a built branch in the tree is frozen', () => {
			expect(
				Object.isFrozen(
					projectPieces([
						{
							kind: 'built',
							items: [
								{
									kind: 'minted',
									text: 'if',
									origin: { from: '$.0', rule: 'when' },
								},
							],
							origin: { from: '$.0', rule: 'when' },
						},
					]).tree[0],
				),
			).toBe(true);
		});

		it("a minted leaf's provenance entry is frozen", () => {
			expect(
				Object.isFrozen(
					projectPieces([
						{
							kind: 'minted',
							text: '#t',
							origin: { from: '$.0', rule: 'and' },
						},
					]).provenance['$.0'],
				),
			).toBe(true);
		});

		it("a minted leaf's provenance entry is not the piece's origin object", () => {
			const origin = { from: '$.0', rule: 'and' as const };

			expect(
				projectPieces([{ kind: 'minted', text: '#t', origin }]).provenance[
					'$.0'
				],
			).not.toBe(origin);
		});

		it("a built branch's provenance entry is not the piece's origin object", () => {
			const origin = { from: '$.0', rule: 'when' as const };

			expect(
				projectPieces([{ kind: 'built', items: [], origin }]).provenance['$.0'],
			).not.toBe(origin);
		});

		it('the deepest branch of (a (b (c (d)))) is not the input branch', () => {
			const sexp = skim('(a (b (c (d))))').tree[0] ?? [];
			const deepest = (
				(
					(sexp as readonly unknown[])[1] as readonly unknown[]
				)[1] as readonly unknown[]
			)[1];

			expect(
				(
					(
						(
							projectPieces([{ kind: 'copied', sexp, from: '$.0', flag: null }])
								.tree[0] as readonly unknown[]
						)[1] as readonly unknown[]
					)[1] as readonly unknown[]
				)[1],
			).not.toBe(deepest);
		});

		it('the tree shares no array with a copied sexp', () => {
			const sexp = skim('(f (g 1))').tree[0] ?? [];

			expect(
				(
					projectPieces([{ kind: 'copied', sexp, from: '$.0', flag: null }])
						.tree[0] as readonly unknown[]
				)[1],
			).not.toBe((sexp as readonly unknown[])[1]);
		});

		it('the top branch is not the copied sexp itself', () => {
			const sexp = skim('(f a)').tree[0] ?? [];

			expect(
				projectPieces([{ kind: 'copied', sexp, from: '$.0', flag: null }])
					.tree[0],
			).not.toBe(sexp);
		});

		it('every branch of the tree is frozen', () => {
			expect(
				Object.isFrozen(
					(
						projectPieces([
							{ kind: 'copied', sexp: ['f', ['g']], from: '$.0', flag: null },
						]).tree[0] as readonly unknown[]
					)[1],
				),
			).toBe(true);
		});

		it('the tree is frozen', () => {
			expect(Object.isFrozen(projectPieces([]).tree)).toBe(true);
		});

		it('the provenance has a null prototype', () => {
			expect(Object.getPrototypeOf(projectPieces([]).provenance)).toBeNull();
		});

		it('the provenance is frozen', () => {
			expect(Object.isFrozen(projectPieces([]).provenance)).toBe(true);
		});

		it('a provenance entry is frozen', () => {
			expect(
				Object.isFrozen(
					projectPieces([
						{ kind: 'copied', sexp: 'x', from: '$.0', flag: null },
					]).provenance['$.0'],
				),
			).toBe(true);
		});

		it('a path never minted reads undefined, toString included', () => {
			expect(
				projectPieces([{ kind: 'copied', sexp: 'x', from: '$.0', flag: null }])
					.provenance['toString' as string],
			).toBeUndefined();
		});

		it('the flags array is frozen', () => {
			expect(Object.isFrozen(projectPieces([]).flags)).toBe(true);
		});

		it('a flag is frozen', () => {
			expect(
				Object.isFrozen(
					projectPieces([
						{
							kind: 'copied',
							sexp: ['delay', 'x'],
							from: '$.0',
							flag: 'unknown-keyword',
						},
					]).flags[0],
				),
			).toBe(true);
		});

		it('the result is frozen', () => {
			expect(Object.isFrozen(projectPieces([]))).toBe(true);
		});
	});
});

describe('projectPieces — nothing handed in is frozen or mutated', () => {
	it('the array handed in is not frozen', () => {
		const pieces = [
			{ kind: 'copied' as const, sexp: ['f', ['g']], from: '$.0', flag: null },
		];

		projectPieces(pieces);

		expect(Object.isFrozen(pieces)).toBe(false);
	});

	it("a copied piece's nested sexp branch is not frozen", () => {
		const inner = ['g'];

		projectPieces([
			{ kind: 'copied', sexp: ['f', inner], from: '$.0', flag: null },
		]);

		expect(Object.isFrozen(inner)).toBe(false);
	});

	it("a built piece's items array is not frozen", () => {
		const items = [
			{ kind: 'copied' as const, sexp: 'x', from: '$.0.1', flag: null },
		];

		projectPieces([
			{ kind: 'built', items, origin: { from: '$.0', rule: null } },
		]);

		expect(Object.isFrozen(items)).toBe(false);
	});

	it("a built piece's origin is not frozen", () => {
		const origin = { from: '$.0', rule: null };

		projectPieces([{ kind: 'built', items: [], origin }]);

		expect(Object.isFrozen(origin)).toBe(false);
	});

	it("a minted leaf's origin is not frozen", () => {
		const origin = { from: '$.0', rule: 'and' as const };

		projectPieces([{ kind: 'minted', text: '#t', origin }]);

		expect(Object.isFrozen(origin)).toBe(false);
	});
});

describe('projectPieces — nothing handed in changes, at any depth', () => {
	it('pieces of every kind handed in deep-equal what they were', () => {
		const pieces: Piece[] = [
			{
				kind: 'copied',
				sexp: ['frob', ['x']],
				from: '$.0',
				flag: 'unknown-keyword',
			},
			{
				kind: 'built',
				items: [{ kind: 'copied', sexp: 'x', from: '$.1.0', flag: null }],
				origin: { from: '$.1', rule: 'let' },
			},
			{ kind: 'minted', text: '#t', origin: { from: '$.2', rule: 'and' } },
		];
		const before = structuredClone(pieces);

		projectPieces(pieces);

		expect(pieces).toStrictEqual(before);
	});

	it('a copied piece handed in is not frozen', () => {
		const piece = {
			kind: 'copied' as const,
			sexp: ['f'],
			from: '$.0',
			flag: null,
		};

		projectPieces([piece]);

		expect(Object.isFrozen(piece)).toBe(false);
	});

	it("a copied piece's top sexp array is not frozen", () => {
		const sexp = ['f', ['g']];

		projectPieces([{ kind: 'copied', sexp, from: '$.0', flag: null }]);

		expect(Object.isFrozen(sexp)).toBe(false);
	});
});

describe('projectPieces — no piece of any kind handed in is frozen', () => {
	it('a built piece handed in is not frozen', () => {
		const piece = {
			kind: 'built' as const,
			items: [],
			origin: { from: '$.0', rule: 'let' as const },
		};

		projectPieces([piece]);

		expect(Object.isFrozen(piece)).toBe(false);
	});

	it('a minted piece handed in is not frozen', () => {
		const piece = {
			kind: 'minted' as const,
			text: '#t',
			origin: { from: '$.0', rule: 'and' as const },
		};

		projectPieces([piece]);

		expect(Object.isFrozen(piece)).toBe(false);
	});

	it("a piece inside a built piece's items, and that piece's own sexp, are not frozen", () => {
		const sexp = ['g'];
		const item = {
			kind: 'copied' as const,
			sexp,
			from: '$.0.0',
			flag: null,
		};

		projectPieces([
			{ kind: 'built', items: [item], origin: { from: '$.0', rule: 'let' } },
		]);

		expect([Object.isFrozen(item), Object.isFrozen(sexp)]).toStrictEqual([
			false,
			false,
		]);
	});
});
