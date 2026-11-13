import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import type { Datum } from '../../reading/types.js';
import toTerm from '../to-term.js';
import type Term from '../types/term.js';

// symbols that head forms or clauses, for the any-datum generator
const HEADS = [
	'define',
	'lambda',
	'if',
	'cond',
	'else',
	'and',
	'or',
	'let',
	'begin',
	'quote',
	'set!',
	'delay',
	'cons-stream',
	'when',
	'case',
	'=>',
];

// WHY a leading v: no keyword, reserved or unsupported, begins with one.
const plainName = fc.stringMatching(/^v[a-z0-9?!-]{0,5}$/);

const atom = fc.oneof(
	fc.bigInt().map((n) => ({ k: 'integer' as const, l: n.toString() })),
	fc.string().map((s) => ({ k: 'string' as const, l: s })),
	fc.constantFrom('#t', '#f').map((l) => ({ k: 'boolean' as const, l })),
	plainName.map((l) => ({ k: 'symbol' as const, l })),
);

/** A proper list of the datums. */
const listOf = (items: readonly Datum[]): Datum => {
	let list: Datum = null;
	for (const item of items.toReversed()) list = [item, list];
	return list;
};

// combinations only: an operator and operands, none a keyword, none empty
const { expression } = fc.letrec<{ expression: Datum }>((tie) => ({
	expression: fc.oneof(
		{ depthSize: 'small' },
		atom,
		fc
			.array(tie('expression'), { minLength: 1, maxLength: 4 })
			.map((items) => listOf(items)),
	),
}));

// any datum at all: keywords, empty lists, improper tails
const { anyDatum } = fc.letrec<{ anyDatum: Datum }>((tie) => ({
	anyDatum: fc.oneof(
		{ depthSize: 'small' },
		atom,
		fc.constantFrom(...HEADS).map((l) => ({ k: 'symbol' as const, l })),
		fc.constant(null),
		fc.tuple(tie('anyDatum'), tie('anyDatum')),
	),
}));

/** The datum at `path` inside `root`, whose own path is `rootPath`. */
const datumAt = (
	root: Datum,
	rootPath: string,
	path: string,
): Datum | undefined => {
	let datum: Datum | undefined = root;
	for (const slot of path.slice(rootPath.length).split('.').slice(1)) {
		datum = Array.isArray(datum)
			? (datum as readonly [Datum, Datum])[Number(slot)]
			: undefined;
	}
	return datum;
};

/** Every term inside a term, itself included. */
const termsIn = (term: Term): Term[] => {
	const found: Term[] = [];
	const stack: Term[] = [term];
	while (stack.length > 0) {
		const next = stack.pop() as Term;
		found.push(next);
		if (next.kind === 'form') stack.push(...next.items);
	}
	return found;
};

describe.skip('toTerm — properties', () => {
	it('a combination of plain atoms converts without failure', () => {
		fc.assert(
			fc.property(expression, (datum) => {
				expect(toTerm(datum, '$.0').kind).not.toBe('syntax');
			}),
		);
	});

	it("every term of a converted combination sits at its own datum's path", () => {
		fc.assert(
			fc.property(expression, fc.nat({ max: 9 }), (datum, index) => {
				const path = `$.${index}`;
				const result = toTerm(datum, path);
				if ('message' in result) throw new Error(result.message);
				for (const term of termsIn(result)) {
					expect(term.origin).not.toBeNull();
					const at = datumAt(datum, path, term.origin ?? '');
					expect(at).not.toBeUndefined();
					if (term.kind === 'name') {
						expect(at).toStrictEqual({ k: 'symbol', l: term.name });
					}
				}
			}),
		);
	});

	it('any datum converts or fails as syntax data, and never throws', () => {
		fc.assert(
			fc.property(anyDatum, (datum) => {
				expect(['value', 'name', 'quotation', 'form', 'syntax']).toContain(
					toTerm(datum, '$.0').kind,
				);
			}),
		);
	});
});
