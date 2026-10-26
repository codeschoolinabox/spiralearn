import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import type { Sexp } from '../../skimming/types.js';
import collectLeaves from '../collect-leaves.js';
import mintBranch from '../mint-branch.js';
import projectPieces from '../project-pieces.js';
import type Piece from '../types/piece.js';
import type RuleName from '../types/rule-name.js';
import walkPositions from '../walk-positions.js';

/** Leaves drawn explicitly: names, a string with escapes, `#t`, non-ASCII. */
function leafArbitrary(): fc.Arbitrary<string> {
	return fc.constantFrom(
		'a',
		'x',
		'f',
		'λ',
		'café',
		'#t',
		String.raw`"a\nb"`,
		'toString',
	);
}

/** Any expression: a leaf, or an application of one to three expressions. */
function expressionArbitrary(): fc.Arbitrary<Sexp> {
	return fc.letrec<{ node: Sexp }>((tie) => ({
		node: fc.oneof(
			{ depthSize: 'small' },
			leafArbitrary(),
			fc.array(tie('node'), { minLength: 1, maxLength: 3 }),
		),
	})).node;
}

/** A binding list of distinct-enough names drawn apart from the expressions. */
function bindingsArbitrary(): fc.Arbitrary<Sexp[]> {
	return fc.array(
		fc
			.tuple(fc.constantFrom('p', 'q', 'r', 'ж'), expressionArbitrary())
			.map(([name, init]): Sexp => [name, init]),
		{ maxLength: 3 },
	);
}

/** A well-formed form of a rule, with the rule that names it. */
function ruleFormArbitrary(): fc.Arbitrary<readonly [RuleName, Sexp]> {
	const expression = expressionArbitrary();
	const body = fc.array(expression, { minLength: 1, maxLength: 2 });

	return fc.oneof(
		fc
			.tuple(
				fc.constantFrom<RuleName>('let', 'let*', 'letrec', 'letrec*'),
				bindingsArbitrary(),
				body,
			)
			.map(
				([rule, bindings, forms]) =>
					[rule, [rule, bindings, ...forms]] as const,
			),
		fc
			.tuple(bindingsArbitrary(), body)
			.map(
				([bindings, forms]) =>
					['named-let', ['let', 'loop', bindings, ...forms]] as const,
			),
		fc
			.tuple(
				fc.constantFrom<RuleName>('and', 'or'),
				fc.array(expression, { maxLength: 3 }),
			)
			.map(([rule, operands]) => [rule, [rule, ...operands]] as const),
		fc
			.tuple(
				fc.constantFrom<RuleName>('when', 'unless'),
				fc.array(expression, { minLength: 2, maxLength: 3 }),
			)
			.map(([rule, items]) => [rule, [rule, ...items]] as const),
		fc
			.tuple(
				fc.array(fc.tuple(expression, expression), { maxLength: 2 }),
				expression,
			)
			.map(
				([clauses, otherwise]) =>
					[
						'cond',
						[
							'cond',
							...clauses.map(([test, value]): Sexp => [test, value]),
							['else', otherwise],
						],
					] as const,
			),
		fc
			.tuple(expression, expression, expression)
			.map(
				([key, value, otherwise]) =>
					[
						'case',
						['case', key, [['1', '2'], value], ['else', otherwise]],
					] as const,
			),
		fc
			.tuple(expression, expression, expression, expression)
			.map(
				([init, step, test, command]) =>
					['do', ['do', [['i', init, step]], [test, 'i'], command]] as const,
			),
		body.map(
			(forms) =>
				['define-procedure', ['define', ['f', 'x'], ...forms]] as const,
		),
	);
}

describe.skip('walkPositions — properties', () => {
	it('a well-formed form whose parts come back unchanged is the given piece', () => {
		fc.assert(
			fc.property(ruleFormArbitrary(), ([rule, sexp]) => {
				const form: Piece = { kind: 'copied', sexp, from: '$.0', flag: null };

				expect(
					walkPositions(
						form,
						rule,
						{ avoid: collectLeaves([form]), forms: {} },
						(piece) => piece,
						(forms) => forms,
					),
				).toBe(form);
			}),
		);
	});

	it('no binder of a let family form is handed to expandCode', () => {
		fc.assert(
			fc.property(
				fc.constantFrom('let', 'let*', 'letrec', 'letrec*'),
				bindingsArbitrary(),
				expressionArbitrary(),
				(head, bindings, bodyForm) => {
					const form: Piece = {
						kind: 'copied',
						sexp: [head, bindings, bodyForm],
						from: '$.0',
						flag: null,
					};

					expect(
						projectPieces([
							walkPositions(
								form,
								head as RuleName,
								{ avoid: collectLeaves([form]), forms: {} },
								(piece) =>
									mintBranch(
										[
											{
												kind: 'minted',
												text: 'CODE',
												origin: { from: '$.9', rule: 'let' },
											},
											piece,
										],
										{ from: '$.9', rule: 'let' },
									),
								(forms) => forms,
							),
						]).tree,
					).toStrictEqual([
						[
							head,
							bindings.map((binding) => [
								(binding as Sexp[])[0],
								['CODE', (binding as Sexp[])[1]],
							]),
							bodyForm,
						],
					]);
				},
			),
		);
	});
});
