import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import type { Sexp } from '../../skimming/types.js';
import collectLeaves from '../collect-leaves.js';
import expandSexp from '../expand-sexp.js';
import projectPieces from '../project-pieces.js';
import RULE_NAMES from '../rule-names.js';
import type Piece from '../types/piece.js';
import type WalkContext from '../types/walk-context.js';

/** Names drawn apart from every keyword: plain, non-ASCII, `toString`. */
const NAMES = ['a', 'b', 'f', 'x', 'λ', 'café', 'toString'] as const;

/** Leaves: the names, `#t`, a string with escapes. */
function leafArbitrary(): fc.Arbitrary<string> {
	return fc.constantFrom(...NAMES, '#t', String.raw`"a\nb"`);
}

function contextOf(form: Piece, admitted: boolean): WalkContext {
	return {
		avoid: collectLeaves([form]),
		forms: admitted
			? Object.assign(
					Object.create(null),
					Object.fromEntries(RULE_NAMES.map((rule) => [rule, true])),
				)
			: {},
	};
}

/** Applications, kernel forms and leaves, with no `.` and no definition. */
function kernelProgramArbitrary(): fc.Arbitrary<Sexp> {
	return fc.letrec<{ node: Sexp }>((tie) => ({
		node: fc.oneof(
			{ depthSize: 'small' },
			leafArbitrary(),
			fc
				.tuple(
					fc.constantFrom('f', 'λ'),
					fc.array(tie('node'), { maxLength: 2 }),
				)
				.map(([head, items]): Sexp => [head, ...items]),
			fc
				.array(tie('node'), { minLength: 2, maxLength: 3 })
				.map((items): Sexp => ['if', ...items]),
			fc
				.array(tie('node'), { minLength: 1, maxLength: 2 })
				.map((items): Sexp => ['begin', ...items]),
			fc
				.array(tie('node'), { minLength: 1, maxLength: 2 })
				.map((body): Sexp => ['lambda', ['x'], ...body]),
			tie('node').map((datum): Sexp => ["'", datum]),
		),
	})).node;
}

/** Well-formed programs that use the derived forms, with no definition. */
function derivedProgramArbitrary(): fc.Arbitrary<Sexp> {
	return fc.letrec<{ node: Sexp }>((tie) => ({
		node: fc.oneof(
			{ depthSize: 'small' },
			leafArbitrary(),
			fc
				.array(tie('node'), { minLength: 1, maxLength: 2 })
				.map((items): Sexp => ['f', ...items]),
			fc
				.tuple(
					fc.constantFrom('let', 'let*', 'letrec', 'letrec*'),
					fc.array(fc.tuple(fc.constantFrom(...NAMES), tie('node')), {
						maxLength: 2,
					}),
					tie('node'),
				)
				.map(
					([head, bindings, body]): Sexp => [
						head,
						bindings.map(([name, init]): Sexp => [name, init]),
						body,
					],
				),
			fc
				.tuple(
					fc.constantFrom('and', 'or'),
					fc.array(tie('node'), { maxLength: 3 }),
				)
				.map(([head, operands]): Sexp => [head, ...operands]),
			fc
				.tuple(
					fc.constantFrom('when', 'unless'),
					fc.array(tie('node'), { minLength: 2, maxLength: 3 }),
				)
				.map(([head, items]): Sexp => [head, ...items]),
			fc
				.array(fc.tuple(tie('node'), tie('node')), {
					minLength: 1,
					maxLength: 2,
				})
				.map(
					(clauses): Sexp => [
						'cond',
						...clauses.map(([test, value]): Sexp => [test, value]),
						['else', 'b'],
					],
				),
			fc
				.tuple(
					fc.array(fc.tuple(fc.constantFrom(...NAMES), tie('node')), {
						maxLength: 2,
					}),
					tie('node'),
				)
				.map(
					([bindings, body]): Sexp => [
						'let',
						'loop',
						bindings.map(([name, init]): Sexp => [name, init]),
						body,
					],
				),
			fc
				.tuple(tie('node'), tie('node'), tie('node'))
				.map(
					([key, value, otherwise]): Sexp => [
						'case',
						key,
						[['1', '2'], value],
						['else', otherwise],
					],
				),
			fc
				.tuple(
					fc.constantFrom(...NAMES),
					tie('node'),
					tie('node'),
					tie('node'),
					tie('node'),
				)
				.map(
					([name, init, step, test, command]): Sexp => [
						'do',
						[[name, init, step]],
						[test, name],
						command,
					],
				),
		),
	})).node;
}

const RULE_KEYWORDS = new Set([
	'let',
	'let*',
	'letrec',
	'letrec*',
	'cond',
	'case',
	'and',
	'or',
	'when',
	'unless',
	'do',
	'do',
]);

/** The keyword heads of a tree's branches, quoted data skipped. */
function keywordHeads(node: Sexp): readonly string[] {
	if (typeof node === 'string' || node[0] === "'") {
		return [];
	}
	const own =
		typeof node[0] === 'string' && RULE_KEYWORDS.has(node[0]) ? [node[0]] : [];

	return [...own, ...node.flatMap((child) => keywordHeads(child))];
}

describe.skip('expandSexp — properties', () => {
	it('a program of applications, kernel forms and leaves comes back as the given piece', () => {
		fc.assert(
			fc.property(kernelProgramArbitrary(), fc.boolean(), (sexp, admitted) => {
				const form: Piece = { kind: 'copied', sexp, from: '$.0', flag: null };

				expect(expandSexp(form, contextOf(form, admitted))).toBe(form);
			}),
		);
	});

	it('with every rule admitted, no rule keyword is left in head position outside quoted data', () => {
		fc.assert(
			fc.property(derivedProgramArbitrary(), (sexp) => {
				const form: Piece = { kind: 'copied', sexp, from: '$.0', flag: null };

				expect(
					keywordHeads(
						projectPieces([expandSexp(form, contextOf(form, true))]).tree[0] ??
							[],
					),
				).toStrictEqual([]);
			}),
		);
	});

	it('with every rule admitted, a well-formed derived program raises no flag', () => {
		fc.assert(
			fc.property(derivedProgramArbitrary(), (sexp) => {
				const form: Piece = { kind: 'copied', sexp, from: '$.0', flag: null };

				expect(
					projectPieces([expandSexp(form, contextOf(form, true))]).flags,
				).toStrictEqual([]);
			}),
		);
	});
});
