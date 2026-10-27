import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import skim from '../../skimming/skim.js';
import type { Sexp } from '../../skimming/types.js';
import expand from '../expand.js';

/** Leaves with nothing to expand: names, `#t`, an escaped string, non-ASCII. */
const PLAIN_LEAVES = [
	'a',
	'f',
	'x',
	'λ',
	'café',
	'toString',
	'#t',
	String.raw`"a\nb"`,
] as const;

/** Leaves that make a form derived, unknown or malformed when they head it. */
const LOADED_LEAVES = [
	'let',
	'and',
	'cond',
	'do',
	'define',
	'define-syntax',
	'unquote',
	'quasiquote',
	'.',
] as const;

/** The abbreviations skimming keeps as a two-item branch's head. */
const PREFIXES = new Set(["'", '`', ',', ',@']);

/** A source text for a sexp, as a reader would type it back. */
function sourceOf(node: Sexp): string {
	if (typeof node === 'string') {
		return node;
	}
	const [head, operand] = node;
	if (
		typeof head === 'string' &&
		PREFIXES.has(head) &&
		node.length === 2 &&
		operand !== undefined
	) {
		return `${head}${sourceOf(operand)}`;
	}

	return `(${node.map((child) => sourceOf(child)).join(' ')})`;
}

/** Quoted data: any leaves, `.` among them, at any depth. */
function datumArbitrary(): fc.Arbitrary<Sexp> {
	const { node } = fc.letrec<{ node: Sexp }>((tie) => ({
		node: fc.oneof(
			{ depthSize: 'small' },
			fc.constantFrom(...PLAIN_LEAVES, ...LOADED_LEAVES),
			fc.array(tie('node'), { maxLength: 3 }),
		),
	}));

	return node;
}

/**
 * Programs with nothing to expand: applications (headless ones included),
 * well-formed kernel forms with plain and dotted formals, quotes whose data
 * hold dots, and plain leaves — no definition.
 */
function plainProgramArbitrary(): fc.Arbitrary<readonly Sexp[]> {
	const { node } = fc.letrec<{ node: Sexp }>((tie) => ({
		node: fc.oneof(
			{ depthSize: 'small' },
			fc.constantFrom(...PLAIN_LEAVES),
			fc
				.tuple(
					fc.constantFrom('f', 'λ'),
					fc.array(tie('node'), { maxLength: 2 }),
				)
				.map(([head, items]): Sexp => [head, ...items]),
			fc
				.tuple(tie('node'), fc.array(tie('node'), { maxLength: 2 }))
				.map(([callee, items]): Sexp => [['f', callee], ...items]),
			fc
				.array(tie('node'), { minLength: 2, maxLength: 3 })
				.map((items): Sexp => ['if', ...items]),
			fc
				.tuple(
					fc.constantFrom<Sexp>(['x'], ['x', '.', 'r'], 'args', []),
					fc.array(tie('node'), { minLength: 1, maxLength: 2 }),
				)
				.map(([formals, body]): Sexp => ['lambda', formals, ...body]),
			datumArbitrary().map((datum): Sexp => ["'", datum]),
		),
	}));

	return fc.array(node, { maxLength: 3 });
}

/**
 * Any program at all: loaded heads, dots, unknown keywords and every
 * abbreviation — `'`, `` ` ``, `,` and `,@` — included.
 */
function anyProgramArbitrary(): fc.Arbitrary<readonly Sexp[]> {
	const { node } = fc.letrec<{ node: Sexp }>((tie) => ({
		node: fc.oneof(
			{ depthSize: 'small' },
			fc.constantFrom(...PLAIN_LEAVES, ...LOADED_LEAVES),
			fc.array(tie('node'), { maxLength: 4 }),
			fc
				.tuple(fc.constantFrom(...Array.from(PREFIXES)), tie('node'))
				.map(([prefix, operand]): Sexp => [prefix, operand]),
		),
	}));

	return fc.array(node, { maxLength: 3 });
}

describe.skip('expand — properties', () => {
	it('a program with nothing to expand comes back deep-equal, each node its own origin, no flags', () => {
		fc.assert(
			fc.property(plainProgramArbitrary(), (program) => {
				const skimmed = skim(program.map((node) => sourceOf(node)).join(' '));
				fc.pre(skimmed.ok);
				const result = expand(skimmed);

				expect(result).toMatchObject({
					ok: true,
					tree: skimmed.tree,
					flags: [],
				});
			}),
		);
	});

	it("a program with nothing to expand: every provenance entry is its own path, rule null, keyed as spans'", () => {
		fc.assert(
			fc.property(plainProgramArbitrary(), (program) => {
				const skimmed = skim(program.map((node) => sourceOf(node)).join(' '));
				fc.pre(skimmed.ok);
				const result = expand(skimmed);

				expect(
					result.ok &&
						Object.entries(result.provenance).toSorted(([a], [b]) =>
							a.localeCompare(b),
						),
				).toStrictEqual(
					Object.keys(skimmed.spans)
						.toSorted((a, b) => a.localeCompare(b))
						.map((path) => [path, { from: path, rule: null }]),
				);
			}),
		);
	});

	it('under forms: [], any ok skim comes back with its tree deep-equal', () => {
		fc.assert(
			fc.property(anyProgramArbitrary(), (program) => {
				const skimmed = skim(program.map((node) => sourceOf(node)).join(' '));
				fc.pre(skimmed.ok);

				expect(expand(skimmed, { forms: [] })).toMatchObject({
					ok: true,
					tree: skimmed.tree,
				});
			}),
		);
	});

	it("under forms: [], any ok skim's provenance is keyed exactly as its spans", () => {
		fc.assert(
			fc.property(anyProgramArbitrary(), (program) => {
				const skimmed = skim(program.map((node) => sourceOf(node)).join(' '));
				fc.pre(skimmed.ok);
				const result = expand(skimmed, { forms: [] });

				expect(
					result.ok &&
						Object.keys(result.provenance).toSorted((a, b) =>
							a.localeCompare(b),
						),
				).toStrictEqual(
					Object.keys(skimmed.spans).toSorted((a, b) => a.localeCompare(b)),
				);
			}),
		);
	});
});
