import { describe, expect, it } from 'vitest';

import skim from '../../skimming/skim.js';
import collectLeaves from '../collect-leaves.js';
import itemsOf from '../items-of.js';
import projectPieces from '../project-pieces.js';
import rewriteDo from '../rewrite-do.js';
import type BuiltPiece from '../types/built-piece.js';
import type Piece from '../types/piece.js';

describe('rewriteDo', () => {
	describe('the template (R7RS § 7.3, do)', () => {
		it.each([
			[
				'(do () (t))',
				[
					[
						'letrec',
						[
							[
								'loop',
								[
									'lambda',
									[],
									[
										'if',
										't',
										['begin', ['if', '#f', '#f']],
										['begin', ['loop']],
									],
								],
							],
						],
						['loop'],
					],
				],
			],
			[
				'(do ((i 0 (+ i 1))) ((= i 3) i))',
				[
					[
						'letrec',
						[
							[
								'loop',
								[
									'lambda',
									['i'],
									[
										'if',
										['=', 'i', '3'],
										['begin', ['if', '#f', '#f'], 'i'],
										['begin', ['loop', ['+', 'i', '1']]],
									],
								],
							],
						],
						['loop', '0'],
					],
				],
			],
			[
				'(do ((i 0 (+ i 1)) (acc 1)) ((= i 3) acc) (display i))',
				[
					[
						'letrec',
						[
							[
								'loop',
								[
									'lambda',
									['i', 'acc'],
									[
										'if',
										['=', 'i', '3'],
										['begin', ['if', '#f', '#f'], 'acc'],
										[
											'begin',
											['display', 'i'],
											['loop', ['+', 'i', '1'], 'acc'],
										],
									],
								],
							],
						],
						['loop', '0', '1'],
					],
				],
			],
		])('%s → its template', (source, tree) => {
			expect(
				projectPieces([
					rewriteDo(
						{
							kind: 'copied',
							sexp: skim(source).tree[0] ?? [],
							from: '$.0',
							flag: null,
						},
						collectLeaves([]),
					) as Piece,
				]).tree,
			).toStrictEqual(tree);
		});
	});

	describe('fresh loop name', () => {
		it.each([
			['(do ((loop 0 1)) (t))', [], 'loop1'],
			['(do () (t))', ['loop'], 'loop1'],
			['(do () (t loop1))', ['loop'], 'loop2'],
		])('%s avoiding %o → %s', (source, avoided, name) => {
			expect(
				projectPieces([
					rewriteDo(
						{
							kind: 'copied',
							sexp: skim(source).tree[0] ?? [],
							from: '$.0',
							flag: null,
						},
						collectLeaves([
							{ kind: 'copied', sexp: avoided, from: '$.9', flag: null },
						]),
					) as Piece,
				]).tree[0]?.[2]?.[0],
			).toBe(name);
		});
	});

	describe('provenance of (do ((i 0)) (t) c)', () => {
		it.each([
			['$.0', { from: '$.0', rule: 'do' }],
			['$.0.1.0.0', { from: '$.0', rule: 'do' }],
			['$.0.1.0.1.1.0', { from: '$.0.1.0.0', rule: null }],
			['$.0.1.0.1.2.1', { from: '$.0.2.0', rule: null }],
			['$.0.1.0.1.2.2.1', { from: '$.0', rule: 'do' }],
			['$.0.1.0.1.2.3.1', { from: '$.0.3', rule: null }],
			['$.0.1.0.1.2.3.2.1', { from: '$.0.1.0.0', rule: null }],
			['$.0.2.0', { from: '$.0', rule: 'do' }],
			['$.0.2.1', { from: '$.0.1.0.1', rule: null }],
		])('%s → %o', (path, origin) => {
			expect(
				projectPieces([
					rewriteDo(
						{
							kind: 'copied',
							sexp: skim('(do ((i 0)) (t) c)').tree[0] ?? [],
							from: '$.0',
							flag: null,
						},
						collectLeaves([]),
					) as Piece,
				]).provenance[path],
			).toStrictEqual(origin);
		});
	});

	describe('shape mismatches → null', () => {
		it.each([
			['(do)'],
			['(do ())'],
			['(do x (t))'],
			['(do (x) (t))'],
			['(do ((i)) (t))'],
			['(do ((i 0 1 2)) (t))'],
			['(do ((. 0)) (t))'],
			['(do ((i .)) (t))'],
			['(do () ())'],
			['(do () t)'],
			['(do () (t .))'],
			['(do () (t) .)'],
			['(let () (t))'],
		])('%s → null', (source) => {
			expect(
				rewriteDo(
					{
						kind: 'copied',
						sexp: skim(source).tree[0] ?? [],
						from: '$.0',
						flag: null,
					},
					collectLeaves([]),
				),
			).toBeNull();
		});
	});
});

describe('rewriteDo — built forms, freezing and the form handed in', () => {
	it("a built form from $.4 → introduced nodes keep the written form's path", () => {
		expect(
			projectPieces([
				rewriteDo(
					{
						kind: 'built',
						items:
							itemsOf({
								kind: 'copied',
								sexp: skim('(do ((i 0)) (t) c)').tree[0] ?? [],
								from: '$.9',
								flag: null,
							}) ?? [],
						origin: { from: '$.4', rule: 'let' },
					},
					collectLeaves([]),
				) as Piece,
			]).provenance['$.0'],
		).toStrictEqual({ from: '$.4', rule: 'do' });
	});

	it('the result is frozen', () => {
		expect(
			Object.isFrozen(
				rewriteDo(
					{
						kind: 'copied',
						sexp: skim('(do ((i 0)) (t) c)').tree[0] ?? [],
						from: '$.0',
						flag: null,
					},
					collectLeaves([]),
				),
			),
		).toBe(true);
	});

	it("the result's items array is frozen", () => {
		expect(
			Object.isFrozen(
				(
					rewriteDo(
						{
							kind: 'copied',
							sexp: skim('(do ((i 0)) (t) c)').tree[0] ?? [],
							from: '$.0',
							flag: null,
						},
						collectLeaves([]),
					) as BuiltPiece
				).items,
			),
		).toBe(true);
	});

	it('the form handed in is left as it was', () => {
		const form: Piece = {
			kind: 'copied',
			sexp: skim('(do ((i 0)) (t) c)').tree[0] ?? [],
			from: '$.0',
			flag: null,
		};
		const before = structuredClone(form);

		rewriteDo(form, collectLeaves([]));

		expect(form).toStrictEqual(before);
	});

	it('the form handed in is not frozen', () => {
		const form: Piece = {
			kind: 'copied',
			sexp: skim('(do ((i 0)) (t) c)').tree[0] ?? [],
			from: '$.0',
			flag: null,
		};

		rewriteDo(form, collectLeaves([]));

		expect(Object.isFrozen(form)).toBe(false);
	});
});

describe('rewriteDo — a branch where a variable stands', () => {
	it.each([['(do (((i) 0)) (t))']])('%s → null', (source) => {
		expect(
			rewriteDo(
				{
					kind: 'copied',
					sexp: skim(source).tree[0] ?? [],
					from: '$.0',
					flag: null,
				},
				collectLeaves([]),
			),
		).toBeNull();
	});
});

describe('rewriteDo — commands are not read inside', () => {
	it.each([
		[
			'(do () (t) (f . x))',
			[
				[
					'letrec',
					[
						[
							'loop',
							[
								'lambda',
								[],
								[
									'if',
									't',
									['begin', ['if', '#f', '#f']],
									['begin', ['f', '.', 'x'], ['loop']],
								],
							],
						],
					],
					['loop'],
				],
			],
		],
	])('%s → %o', (source, tree) => {
		expect(
			projectPieces([
				rewriteDo(
					{
						kind: 'copied',
						sexp: skim(source).tree[0] ?? [],
						from: '$.0',
						flag: null,
					},
					collectLeaves([]),
				) as Piece,
			]).tree,
		).toStrictEqual(tree);
	});
});

describe('rewriteDo — the avoided names handed in', () => {
	it('an ordinary avoid record is not frozen', () => {
		const avoid: Record<string, true> = { loop: true };

		rewriteDo(
			{
				kind: 'copied',
				sexp: skim('(do () (t))').tree[0] ?? [],
				from: '$.0',
				flag: null,
			},
			avoid,
		);

		expect(Object.isFrozen(avoid)).toBe(false);
	});

	it('an ordinary avoid record gains no key', () => {
		const avoid: Record<string, true> = { loop: true };

		rewriteDo(
			{
				kind: 'copied',
				sexp: skim('(do () (t))').tree[0] ?? [],
				from: '$.0',
				flag: null,
			},
			avoid,
		);

		expect(Object.keys(avoid)).toStrictEqual(['loop']);
	});
});

describe('rewriteDo — the loop name everywhere, every introduced node, and the dots', () => {
	it('(do ((loop 0 1)) (t)) → loop1 in the binding, the recursive call and the closing call', () => {
		expect(
			projectPieces([
				rewriteDo(
					{
						kind: 'copied',
						sexp: skim('(do ((loop 0 1)) (t))').tree[0] ?? [],
						from: '$.0',
						flag: null,
					},
					collectLeaves([]),
				) as Piece,
			]).tree,
		).toStrictEqual([
			[
				'letrec',
				[
					[
						'loop1',
						[
							'lambda',
							['loop'],
							[
								'if',
								't',
								['begin', ['if', '#f', '#f']],
								['begin', ['loop1', '1']],
							],
						],
					],
				],
				['loop1', '0'],
			],
		]);
	});

	it('(do ((i 0 s)) (t e) c) → the provenance of every node', () => {
		const introduced = { from: '$.0', rule: 'do' };

		expect({
			...projectPieces([
				rewriteDo(
					{
						kind: 'copied',
						sexp: skim('(do ((i 0 s)) (t e) c)').tree[0] ?? [],
						from: '$.0',
						flag: null,
					},
					collectLeaves([]),
				) as Piece,
			]).provenance,
		}).toStrictEqual({
			'$.0': introduced,
			'$.0.0': introduced,
			'$.0.1': introduced,
			'$.0.1.0': introduced,
			'$.0.1.0.0': introduced,
			'$.0.1.0.1': introduced,
			'$.0.1.0.1.0': introduced,
			'$.0.1.0.1.1': introduced,
			'$.0.1.0.1.1.0': { from: '$.0.1.0.0', rule: null },
			'$.0.1.0.1.2': introduced,
			'$.0.1.0.1.2.0': introduced,
			'$.0.1.0.1.2.1': { from: '$.0.2.0', rule: null },
			'$.0.1.0.1.2.2': introduced,
			'$.0.1.0.1.2.2.0': introduced,
			'$.0.1.0.1.2.2.1': introduced,
			'$.0.1.0.1.2.2.1.0': introduced,
			'$.0.1.0.1.2.2.1.1': introduced,
			'$.0.1.0.1.2.2.1.2': introduced,
			'$.0.1.0.1.2.2.2': { from: '$.0.2.1', rule: null },
			'$.0.1.0.1.2.3': introduced,
			'$.0.1.0.1.2.3.0': introduced,
			'$.0.1.0.1.2.3.1': { from: '$.0.3', rule: null },
			'$.0.1.0.1.2.3.2': introduced,
			'$.0.1.0.1.2.3.2.0': introduced,
			'$.0.1.0.1.2.3.2.1': { from: '$.0.1.0.2', rule: null },
			'$.0.2': introduced,
			'$.0.2.0': introduced,
			'$.0.2.1': { from: '$.0.1.0.1', rule: null },
		});
	});

	it.each([['(do ((i 0 .)) (t))'], ['(do () (.))']])('%s → null', (source) => {
		expect(
			rewriteDo(
				{
					kind: 'copied',
					sexp: skim(source).tree[0] ?? [],
					from: '$.0',
					flag: null,
				},
				collectLeaves([]),
			),
		).toBeNull();
	});

	it('a leaf is no branch of at least three items: the leaf do → null', () => {
		expect(
			rewriteDo(
				{ kind: 'copied', sexp: 'do', from: '$.0', flag: null },
				collectLeaves([]),
			),
		).toBeNull();
	});

	it.each([
		[
			'(do ((i 0 (f . x))) ((g . y)))',
			[
				[
					'letrec',
					[
						[
							'loop',
							[
								'lambda',
								['i'],
								[
									'if',
									['g', '.', 'y'],
									['begin', ['if', '#f', '#f']],
									['begin', ['loop', ['f', '.', 'x']]],
								],
							],
						],
					],
					['loop', '0'],
				],
			],
		],
	])(
		'a dot nested inside a step and in the test is not read: %s → a rewrite placing both whole',
		(source, tree) => {
			expect(
				projectPieces([
					rewriteDo(
						{
							kind: 'copied',
							sexp: skim(source).tree[0] ?? [],
							from: '$.0',
							flag: null,
						},
						collectLeaves([]),
					) as Piece,
				]).tree,
			).toStrictEqual(tree);
		},
	);

	it('an unfrozen form handed in stays unfrozen at the top and nested: never frozen or mutated', () => {
		const form: Piece = {
			kind: 'copied',
			sexp: ['do', [['i', '0']], ['t', ['e']], ['c']],
			from: '$.0',
			flag: null,
		};

		rewriteDo(form, collectLeaves([]));

		expect([
			Object.isFrozen(form.sexp),
			Object.isFrozen((form.sexp as readonly unknown[])[2]),
		]).toStrictEqual([false, false]);
	});

	it('a dot nested inside an init is not read: (do ((i (f . x))) (t)) → a rewrite', () => {
		expect(
			rewriteDo(
				{
					kind: 'copied',
					sexp: skim('(do ((i (f . x))) (t))').tree[0] ?? [],
					from: '$.0',
					flag: null,
				},
				collectLeaves([]),
			),
		).not.toBeNull();
	});
});
