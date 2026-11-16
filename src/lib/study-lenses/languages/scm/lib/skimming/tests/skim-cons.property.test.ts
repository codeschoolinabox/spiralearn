// cspell:ignore skimming sexp sexps

import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import skimCons from '../skim-cons.js';
import skim from '../skim.js';
import type { ConsSexp, Sexp } from '../types.js';

// A source is a soup of the tokens a stray dot meets — brackets of both kinds,
// every prefix form, the dot itself, a symbol and a string — joined by spaces,
// so `.` never lexes into a longer token and most sources are malformed.
const TOKENS = [
	'(',
	')',
	'[',
	']',
	"'",
	'`',
	',',
	',@',
	'#;',
	'.',
	'x',
	'"s"',
] as const;

/** The leaves an abbreviation is written with; no other token slices to one. */
const PREFIXES: ReadonlySet<string> = new Set(["'", '`', ',', ',@']);

/** What one projection says about one source, by source offset. */
type Facts = {
	/** `<prefix start>:<operand start>`, one per abbreviation wrapper. */
	readonly pairs: ReadonlySet<string>;
	/** Prefix starts whose chain of nested wrappers ends in the leaf `.`. */
	readonly dotted: ReadonlySet<number>;
	/** The start of every written leaf that is neither a prefix nor a dot. */
	readonly leaves: readonly number[];
};

function sources(): fc.Arbitrary<string> {
	return fc
		.array(fc.constantFrom(...TOKENS), { maxLength: 16 })
		.map((tokens) => tokens.join(' '));
}

// The same soup with the lexical faults added -- an unterminated string, a
// malformed number, an unterminated block comment and an unreadable hash form,
// whose `\` also makes invalid escapes inside a string -- so the lexical
// seam's failures meet the structural ones.
function faultySources(): fc.Arbitrary<string> {
	return fc
		.array(fc.constantFrom(...TOKENS, '"open', '1.2.3', '#|', '#\\'), {
			maxLength: 16,
		})
		.map((tokens) => tokens.join(' '));
}

function startAt(
	spans: Readonly<Record<string, { readonly start: number } | undefined>>,
	path: string,
): number {
	return spans[path]?.start ?? -1;
}

/** An element-array abbreviation: `[prefix, operand]`. */
function isWrapper(sexp: Sexp): sexp is readonly [string, Sexp] {
	return (
		typeof sexp !== 'string' &&
		sexp.length === 2 &&
		typeof sexp[0] === 'string' &&
		PREFIXES.has(sexp[0])
	);
}

/** Whether a wrapper's chain of nested wrappers bottoms out in the leaf `.`. */
function endsInDot(wrapper: readonly [string, Sexp]): boolean {
	let operand = wrapper[1];

	while (isWrapper(operand)) {
		operand = operand[1];
	}

	return operand === '.';
}

function elementFacts(source: string): Facts {
	const { tree, spans } = skim(source);
	const index = spans as Record<string, { readonly start: number } | undefined>;
	const pairs = new Set<string>();
	const dotted = new Set<number>();
	const leaves: number[] = [];
	const stack = tree.map((sexp, at) => ({ sexp, path: `$.${at}` }));

	for (let entry = stack.pop(); entry !== undefined; entry = stack.pop()) {
		const { sexp, path } = entry;

		if (typeof sexp === 'string') {
			if (sexp !== '.') leaves.push(startAt(index, path));
		} else if (isWrapper(sexp)) {
			const prefix = startAt(index, `${path}.0`);

			pairs.add(`${prefix}:${startAt(index, `${path}.1`)}`);
			if (endsInDot(sexp)) dotted.add(prefix);
			stack.push({ sexp: sexp[1], path: `${path}.1` });
		} else {
			stack.push(
				...sexp.map((member, at) => ({ sexp: member, path: `${path}.${at}` })),
			);
		}
	}

	return { pairs, dotted, leaves: leaves.toSorted((a, b) => a - b) };
}

/** A cons abbreviation: `[prefix, [operand, null]]`. */
function isConsWrapper(
	sexp: readonly [ConsSexp, ConsSexp],
): sexp is readonly [string, readonly [ConsSexp, null]] {
	const [car, cdr] = sexp;

	return (
		typeof car === 'string' &&
		PREFIXES.has(car) &&
		cdr !== null &&
		typeof cdr !== 'string' &&
		cdr[1] === null
	);
}

function consFacts(source: string): Facts {
	const { tree, spans } = skimCons(source);
	const index = spans as unknown as Record<
		string,
		{ readonly start: number } | undefined
	>;
	const pairs = new Set<string>();
	const leaves: number[] = [];
	const stack: { sexp: ConsSexp; path: string }[] = tree.map((sexp, at) => ({
		sexp,
		path: `$.${at}`,
	}));

	for (let entry = stack.pop(); entry !== undefined; entry = stack.pop()) {
		const { sexp, path } = entry;

		if (typeof sexp === 'string') {
			leaves.push(startAt(index, path));
		} else if (sexp !== null && isConsWrapper(sexp)) {
			pairs.add(
				`${startAt(index, `${path}.0`)}:${startAt(index, `${path}.1.0`)}`,
			);
			stack.push({ sexp: sexp[1][0], path: `${path}.1.0` });
		} else if (sexp !== null) {
			stack.push(
				{ sexp: sexp[0], path: `${path}.0` },
				{ sexp: sexp[1], path: `${path}.1` },
			);
		}
	}

	return {
		pairs,
		dotted: new Set(),
		leaves: leaves.toSorted((a, b) => a - b),
	};
}

describe('skimCons', () => {
	describe('agrees with skim about every prefix', () => {
		it('every prefix it wraps takes the operand skim gives it', () => {
			fc.assert(
				fc.property(sources(), (source) => {
					const elements = elementFacts(source).pairs;

					expect(
						Array.from(consFacts(source).pairs).filter(
							(pair) => !elements.has(pair),
						),
					).toStrictEqual([]);
				}),
			);
		});

		it('every prefix skim wraps around no dot it wraps too', () => {
			fc.assert(
				fc.property(sources(), (source) => {
					const elements = elementFacts(source);
					const cons = consFacts(source).pairs;

					expect(
						Array.from(elements.pairs).filter(
							(pair) =>
								!elements.dotted.has(Number(pair.split(':')[0])) &&
								!cons.has(pair),
						),
					).toStrictEqual([]);
				}),
			);
		});

		it('both keep the same written leaves, the dot apart', () => {
			fc.assert(
				fc.property(sources(), (source) => {
					expect(consFacts(source).leaves).toStrictEqual(
						elementFacts(source).leaves,
					);
				}),
			);
		});
	});

	describe('orders its failures by their starts', () => {
		it('no two failures share a start', () => {
			fc.assert(
				fc.property(faultySources(), (source) => {
					for (const result of [skim(source), skimCons(source)]) {
						const starts = result.failures.map((failure) => failure.span.start);

						expect(new Set(starts).size).toBe(starts.length);
						expect(starts).toStrictEqual(starts.toSorted((a, b) => a - b));
					}
				}),
				{ numRuns: 5000 },
			);
		});
	});
});
