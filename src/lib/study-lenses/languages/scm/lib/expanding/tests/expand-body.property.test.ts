import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import type { Sexp } from '../../skimming/types.js';
import collectLeaves from '../collect-leaves.js';
import expandBody from '../expand-body.js';
import mintBranch from '../mint-branch.js';
import projectPieces from '../project-pieces.js';
import type Piece from '../types/piece.js';
import type WalkContext from '../types/walk-context.js';

const SCAN: WalkContext = {
	avoid: collectLeaves([]),
	forms: Object.assign(Object.create(null), { 'scan-out': true }),
};

const NO_SCAN: WalkContext = { avoid: collectLeaves([]), forms: {} };

/** An expression that is never a definition: a leaf or an application. */
function expressionArbitrary(): fc.Arbitrary<Sexp> {
	return fc.letrec<{ node: Sexp }>((tie) => ({
		node: fc.oneof(
			{ depthSize: 'small' },
			fc.constantFrom('a', 'x', 'λ', '#t', String.raw`"a\nb"`, 'toString'),
			fc
				.array(tie('node'), { minLength: 1, maxLength: 3 })
				.filter((items) => items[0] !== 'define'),
		),
	})).node;
}

function markCode(piece: Piece): Piece {
	return mintBranch(
		[
			{ kind: 'minted', text: 'CODE', origin: { from: '$.9', rule: 'let' } },
			piece,
		],
		{ from: '$.9', rule: 'let' },
	);
}

function copiedBody(forms: readonly Sexp[]): readonly Piece[] {
	return forms.map(
		(sexp, index): Piece => ({
			kind: 'copied',
			sexp,
			from: `$.0.${index + 2}`,
			flag: null,
		}),
	);
}

function sameCode(piece: Piece): Piece {
	return piece;
}

describe('expandBody — properties', () => {
	it('a body with no leading definition: one expandCode result per form, in order', () => {
		fc.assert(
			fc.property(
				fc.array(expressionArbitrary(), { minLength: 1, maxLength: 4 }),
				(forms) => {
					expect(
						projectPieces(expandBody(copiedBody(forms), '$.0', SCAN, markCode))
							.tree,
					).toStrictEqual(forms.map((form) => ['CODE', form]));
				},
			),
		);
	});

	it('scan-out not admitted, every form handed back as it was: the given array', () => {
		fc.assert(
			fc.property(
				fc.array(expressionArbitrary(), { minLength: 1, maxLength: 4 }),
				(forms) => {
					const body = copiedBody(forms);

					expect(expandBody(body, '$.0', NO_SCAN, sameCode)).toBe(body);
				},
			),
		);
	});

	it('k ≥ 1 leading variable definitions, scan-out admitted: expandCode once, on a letrec*', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.tuple(fc.constantFrom('p', 'q', 'ж'), expressionArbitrary()),
					{ minLength: 1, maxLength: 3 },
				),
				fc.array(expressionArbitrary(), { minLength: 1, maxLength: 2 }),
				(definitions, expressions) => {
					const { tree } = projectPieces(
						expandBody(
							copiedBody([
								...definitions.map(
									([name, init]): Sexp => ['define', name, init],
								),
								...expressions,
							]),
							'$.0',
							SCAN,
							markCode,
						),
					);

					expect([
						tree.length,
						(tree[0] as Sexp[])[0],
						((tree[0] as Sexp[])[1] as Sexp[])[0],
					]).toStrictEqual([1, 'CODE', 'letrec*']);
				},
			),
		);
	});
});
