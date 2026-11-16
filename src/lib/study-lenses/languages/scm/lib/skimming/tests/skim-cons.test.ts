// cspell:ignore skimming sexp sexps quasiquote unquote

import { describe, expect, it } from 'vitest';

import type { SourceSpan } from '../../lib/lexing/types.js';
import skimCons from '../skim-cons.js';

/**
 * Every node's path, found by walking the tree rather than by reading the index.
 *
 * The sequence is a JS array, so its members are `$.<i>`; everything below is a
 * cons chain, so a pair's car is `.0` and its cdr is `.1`. A leaf and the empty
 * list terminate. `Array.isArray` is what distinguishes a pair here, and it is
 * safe ONLY in a test: it does not narrow the published readonly tuple, which is
 * why `types.ts` forbids it in the module and offers three positive tests
 * instead.
 */
function nodePaths(result: ReturnType<typeof skimCons>): readonly string[] {
	const found: string[] = [];
	const stack = result.tree.map((node, index) => ({
		node: node as unknown,
		path: `$.${index}`,
	}));

	while (stack.length > 0) {
		const entry = stack.pop();

		if (entry === undefined) {
			break;
		}

		found.push(entry.path);

		if (Array.isArray(entry.node)) {
			stack.push(
				{ node: entry.node[0] as unknown, path: `${entry.path}.0` },
				{ node: entry.node[1] as unknown, path: `${entry.path}.1` },
			);
		}
	}

	return found;
}

/**
 * Every path in the index that addresses nothing in the tree.
 *
 * `types.ts` says the index is total over the tree; this is one half of that,
 * and a view walking `spans` to underline what it drew depends on it completely.
 */
function orphanPaths(result: ReturnType<typeof skimCons>): readonly string[] {
	const live = new Set(nodePaths(result));

	return Object.keys(result.spans).filter((path) => !live.has(path));
}

/**
 * Every node in the tree the index does not locate — the OTHER half, which
 * `skim.test.ts` has no equivalent of. Structural spans are minted at frame
 * close and leaf spans at placement, so a hole would appear between the two and
 * nothing else here would see it.
 */
function unlocatedPaths(
	result: ReturnType<typeof skimCons>,
): readonly string[] {
	const keys = new Set(Object.keys(result.spans));

	return nodePaths(result).filter((path) => !keys.has(path));
}

/**
 * One whole span, by a path written as a literal.
 *
 * The cast is `ConsPath`'s brand doing exactly what it is for: a bare string is
 * not a cons path, so a test minting one pays for it here, once, rather than at
 * every assertion. A consumer walking paths the module handed it needs no cast.
 */
function spanOf(
	result: ReturnType<typeof skimCons>,
	path: string,
): SourceSpan | undefined {
	return (result.spans as Record<string, SourceSpan | undefined>)[path];
}

/** One span as the pair of offsets it covers. */
function at(
	result: ReturnType<typeof skimCons>,
	path: string,
): readonly [number, number] | undefined {
	const span = (result.spans as Record<string, { start: number; end: number }>)[
		path
	];

	return span === undefined ? undefined : [span.start, span.end];
}

/** Every cause reported, in the order reported. */
function causes(result: ReturnType<typeof skimCons>): readonly string[] {
	return result.failures.map((failure) => failure.cause);
}

/** Every failure as `cause@start`, in the order reported. */
function failuresAt(result: ReturnType<typeof skimCons>): readonly string[] {
	return result.failures.map(
		(failure) => `${failure.cause}@${failure.span.start}`,
	);
}

describe('skimCons', () => {
	describe('zero — nothing to skim', () => {
		it('empty source → an empty sequence', () => {
			expect(skimCons('').tree).toStrictEqual([]);
		});

		it('empty source → no spans', () => {
			expect(Object.keys(skimCons('').spans)).toStrictEqual([]);
		});

		it('empty source → no failures', () => {
			expect(skimCons('').failures).toStrictEqual([]);
		});

		it('empty source → ok', () => {
			expect(skimCons('').ok).toBe(true);
		});

		it('whitespace only → an empty sequence', () => {
			expect(skimCons('  \n\t ').tree).toStrictEqual([]);
		});
	});

	describe('zero — a call that is not a skim', () => {
		it('a number source throws', () => {
			expect(() => skimCons(42 as unknown as string)).toThrow(TypeError);
		});

		it('an undefined source throws', () => {
			expect(() => skimCons(undefined as unknown as string)).toThrow(TypeError);
		});

		it('the throw names this surface, not its sibling', () => {
			expect(() => skimCons(42 as unknown as string)).toThrow(/^skimCons:/);
		});
	});

	describe('one — a single leaf', () => {
		it('a lone symbol is one leaf in the sequence', () => {
			expect(skimCons('foo').tree).toStrictEqual(['foo']);
		});

		it('a leaf is not wrapped in a pair', () => {
			expect(skimCons('foo').spans).toHaveProperty('$.0');
		});

		it('a lone symbol spans its own characters', () => {
			expect(at(skimCons('foo'), '$.0')).toStrictEqual([0, 3]);
		});
	});

	describe('one — a single branch', () => {
		it('the empty list is null, not an empty cell', () => {
			expect(skimCons('()').tree).toStrictEqual([null]);
		});

		it('a written empty list spans its own two characters', () => {
			expect(at(skimCons('()'), '$.0')).toStrictEqual([0, 2]);
		});

		it('a bracketed empty list is the same value', () => {
			expect(skimCons('[]').tree).toStrictEqual([null]);
		});

		it('a one-element list is one pair ending in the empty list', () => {
			expect(skimCons('(a)').tree).toStrictEqual([['a', null]]);
		});

		it('a two-element list is two pairs', () => {
			expect(skimCons('(a b)').tree).toStrictEqual([['a', ['b', null]]]);
		});

		it('brackets and parentheses fold to one value', () => {
			expect(skimCons('[a b]').tree).toStrictEqual(skimCons('(a b)').tree);
		});
	});

	describe('many — sequence and nesting', () => {
		it('three top-level forms stay three members of a JS array', () => {
			expect(skimCons('1 2 3').tree).toStrictEqual(['1', '2', '3']);
		});

		it('one three-element form is a chain, not a sequence', () => {
			expect(skimCons('(1 2 3)').tree).toStrictEqual([
				['1', ['2', ['3', null]]],
			]);
		});

		it('a sequence and a form of the same length are different values', () => {
			expect(skimCons('1 2 3').tree).not.toStrictEqual(
				skimCons('(1 2 3)').tree,
			);
		});

		it('a nested form is a chain inside a car', () => {
			expect(skimCons('(a (b c))').tree).toStrictEqual([
				['a', [['b', ['c', null]], null]],
			]);
		});

		it('a realistic definition folds', () => {
			expect(skimCons('(define (square x) (* x x))').tree).toStrictEqual([
				[
					'define',
					[
						['square', ['x', null]],
						[['*', ['x', ['x', null]]], null],
					],
				],
			]);
		});
	});

	describe('boundaries — a leaf is the source, verbatim', () => {
		it('a string literal keeps its quotes', () => {
			expect(skimCons('"hello"').tree).toStrictEqual(['"hello"']);
		});

		it('an escape is two characters, not one', () => {
			expect(skimCons(String.raw`"a\nb"`).tree).toStrictEqual([
				String.raw`"a\nb"`,
			]);
		});

		it('a string leaf cannot collide with the symbol of the same text', () => {
			expect(skimCons('"a" a').tree).toStrictEqual(['"a"', 'a']);
		});

		it('a boolean is its own text', () => {
			expect(skimCons('#t').tree).toStrictEqual(['#t']);
		});
	});

	describe('boundaries — what carries no shape', () => {
		it('a line comment leaves nothing behind', () => {
			expect(skimCons('a ; comment\nb').tree).toStrictEqual(['a', 'b']);
		});

		it('a comment contributes no span', () => {
			expect(orphanPaths(skimCons('a ; comment\nb'))).toStrictEqual([]);
		});
	});

	describe('boundaries — abbreviations keep the character typed', () => {
		it('a quote wraps into a proper two-element list', () => {
			expect(skimCons("'x").tree).toStrictEqual([["'", ['x', null]]]);
		});

		it('the expansion name is never minted', () => {
			expect(JSON.stringify(skimCons("'x").tree)).not.toContain('quote');
		});

		it('a quote before a list wraps the list, not its head', () => {
			expect(skimCons("'(1 2)").tree).toStrictEqual([
				["'", [['1', ['2', null]], null]],
			]);
		});

		it('two quotes nest', () => {
			expect(skimCons("''x").tree).toStrictEqual([
				["'", [["'", ['x', null]], null]],
			]);
		});

		it('unquote-splicing keeps both characters', () => {
			expect(skimCons(',@x').tree).toStrictEqual([[',@', ['x', null]]]);
		});

		it('quasiquote keeps its backtick', () => {
			expect(skimCons('`x').tree).toStrictEqual([['`', ['x', null]]]);
		});
	});

	describe('boundaries — the datum comment discards', () => {
		it('a discarded branch leaves the sibling before it located', () => {
			expect(at(skimCons('a #;(b) c'), '$.0')).toStrictEqual([0, 1]);
		});

		it('a marked leaf never reaches the tree', () => {
			expect(skimCons('#;a b').tree).toStrictEqual(['b']);
		});

		it('a marked form never reaches the tree', () => {
			expect(skimCons('#;(a b) c').tree).toStrictEqual(['c']);
		});

		it('a discarded form leaves no address behind', () => {
			expect(orphanPaths(skimCons('#;(a b) c'))).toStrictEqual([]);
		});

		it('a marker before a quoted form discards the whole form', () => {
			expect(skimCons("#;'(1 2) c").tree).toStrictEqual(['c']);
		});
	});

	// WHY: the five prefixes share ONE stack, popped from the top — an
	// abbreviation wraps and the cascade goes on, a datum comment discards and
	// stops — the reader's rule (`../reading/build.ts` § applyPending). Every row
	// but the guards reads otherwise on two lists, where a waiting marker
	// discards the sexp together with every waiting abbreviation.
	describe('boundaries — prefixes wait on one stack, in the order written', () => {
		it.skip('a quote reaches past a datum comment to the sexp after it', () => {
			expect(skimCons("'#;a b").tree).toStrictEqual([["'", ['b', null]]]);
		});

		it.skip('the quote that reached past reports nothing', () => {
			expect(skimCons("'#;a b").failures).toStrictEqual([]);
		});

		it.skip('the quote that reached past locates every level', () => {
			const result = skimCons("'#;a b");

			expect([
				at(result, '$.0'),
				at(result, '$.0.0'),
				at(result, '$.0.1'),
				at(result, '$.0.1.0'),
				at(result, '$.0.1.1'),
			]).toStrictEqual([
				[0, 6],
				[0, 1],
				[5, 6],
				[5, 6],
				[6, 6],
			]);
		});

		it.skip('a quote left with nothing after the comment dangles', () => {
			const result = skimCons("' #; a");

			expect([result.tree, failuresAt(result)]).toStrictEqual([
				[],
				['dangling-prefix@0'],
			]);
		});

		it.skip('the quotes above a comment are spent on the sexp it discards', () => {
			expect(skimCons("' #; ' a b").tree).toStrictEqual([["'", ['b', null]]]);
		});

		it.skip('the innermost comment takes the first sexp, not the outermost', () => {
			expect(skimCons("#; ' #; a b c").tree).toStrictEqual(['c']);
		});

		it.skip('a quote waits past two comments', () => {
			expect(skimCons("' #; #; a b c").tree).toStrictEqual([
				["'", ['c', null]],
			]);
		});

		it.skip('a discarded branch hands the quote below its comment back', () => {
			expect(skimCons("' #; (a b) c").tree).toStrictEqual([["'", ['c', null]]]);
		});

		it.skip('a branch hands a quote back inside its parent', () => {
			expect(skimCons("(' #; (a) b)").tree).toStrictEqual([
				[["'", ['b', null]], null],
			]);
		});

		it.skip('a quote handed back with nothing left in its frame dangles', () => {
			const result = skimCons("(' #; a)");

			expect([result.tree, failuresAt(result)]).toStrictEqual([
				[null],
				['dangling-prefix@1'],
			]);
		});

		it.skip('a marker before a quote still discards the quoted sexp', () => {
			expect(skimCons("#;'a b").tree).toStrictEqual(['b']);
		});

		it.skip('an outer marker takes the branch after the one the inner discarded', () => {
			expect(skimCons('#;#;(a)(b) c').tree).toStrictEqual(['c']);
		});

		it.skip('a quote before a stray close still takes the sexp after it', () => {
			const result = skimCons("' ) x");

			expect([result.tree, failuresAt(result)]).toStrictEqual([
				[["'", ['x', null]]],
				['unexpected-close@2'],
			]);
		});
	});

	describe('boundaries — the dotted tail', () => {
		it('a dotted pair is one pair with a leaf in its cdr', () => {
			expect(skimCons('(a . b)').tree).toStrictEqual([['a', 'b']]);
		});

		it('a dotted tail after two elements', () => {
			expect(skimCons('(1 2 . 3)').tree).toStrictEqual([['1', ['2', '3']]]);
		});

		it('a written empty list in tail position makes a proper list', () => {
			expect(skimCons('(1 . ())').tree).toStrictEqual([['1', null]]);
		});

		it('a dotted list of a list is the flattened proper list', () => {
			expect(skimCons('(a . (b c))').tree).toStrictEqual(
				skimCons('(a b c)').tree,
			);
		});

		it('an improper list and its proper near-twin are different values', () => {
			expect(skimCons('(1 2 . 3)').tree).not.toStrictEqual(
				skimCons('(1 2 3)').tree,
			);
		});

		it('a well-placed dot is no failure', () => {
			expect(skimCons('(a . b)').failures).toStrictEqual([]);
		});

		it('nested dotted frames each get their own answer', () => {
			expect(skimCons('(1 . (2 . 3))').tree).toStrictEqual([['1', ['2', '3']]]);
		});

		it('a dot carries no address of its own', () => {
			expect(at(skimCons('(a . b)'), '$.0.1')).toStrictEqual([5, 6]);
		});
	});

	describe('interfaces — spans locate the cells the source never wrote', () => {
		it('a head pair spans its open delimiter through its close', () => {
			expect(at(skimCons('(1 2)'), '$.0')).toStrictEqual([0, 5]);
		});

		it('a leaf spans its own characters', () => {
			expect(at(skimCons('(1 2)'), '$.0.0')).toStrictEqual([1, 2]);
		});

		it('a structural pair spans what it contains, not the close delimiter', () => {
			expect(at(skimCons('(1 2)'), '$.0.1')).toStrictEqual([3, 4]);
		});

		it('a structural pair holds the element that follows it', () => {
			expect(at(skimCons('(1 2)'), '$.0.1.0')).toStrictEqual([3, 4]);
		});

		it('a synthesized terminator is zero-width at the end of its sibling car', () => {
			expect(at(skimCons('(1 2)'), '$.0.1.1')).toStrictEqual([4, 4]);
		});

		it('a one-element list places its terminator at 2, not past the close', () => {
			expect(at(skimCons('(1)'), '$.0.1')).toStrictEqual([2, 2]);
		});

		it('a one-element list does not place it at the end of its parent', () => {
			expect(at(skimCons('(1)'), '$.0')).toStrictEqual([0, 3]);
		});

		it('an abbreviation head pair spans the whole abbreviation', () => {
			expect(at(skimCons("'x"), '$.0')).toStrictEqual([0, 2]);
		});

		it('an abbreviation prefix spans its one character', () => {
			expect(at(skimCons("'x"), '$.0.0')).toStrictEqual([0, 1]);
		});

		it('an abbreviation structural pair spans what it contains', () => {
			expect(at(skimCons("'x"), '$.0.1')).toStrictEqual([1, 2]);
		});

		it('an abbreviation terminator sits after the wrapped sexp', () => {
			expect(at(skimCons("'x"), '$.0.1.1')).toStrictEqual([2, 2]);
		});

		it('a nested abbreviation locates every level', () => {
			const result = skimCons("''x");

			expect([
				at(result, '$.0'),
				at(result, '$.0.0'),
				at(result, '$.0.1'),
				at(result, '$.0.1.0'),
				at(result, '$.0.1.0.0'),
				at(result, '$.0.1.0.1'),
				at(result, '$.0.1.0.1.0'),
				at(result, '$.0.1.0.1.1'),
				at(result, '$.0.1.1'),
			]).toStrictEqual([
				[0, 3],
				[0, 1],
				[1, 3],
				[1, 3],
				[1, 2],
				[2, 3],
				[2, 3],
				[3, 3],
				[3, 3],
			]);
		});

		it('a dotted pair locates both halves and nothing between', () => {
			const result = skimCons('(a . b)');

			expect([
				at(result, '$.0'),
				at(result, '$.0.0'),
				at(result, '$.0.1'),
			]).toStrictEqual([
				[0, 7],
				[1, 2],
				[5, 6],
			]);
		});

		it('a dotted tail after two elements keeps its structural pair', () => {
			const result = skimCons('(1 2 . 3)');

			expect([
				at(result, '$.0.1'),
				at(result, '$.0.1.0'),
				at(result, '$.0.1.1'),
			]).toStrictEqual([
				[3, 8],
				[3, 4],
				[7, 8],
			]);
		});
	});

	describe('interfaces — the index is total over the tree', () => {
		const corpus = [
			'',
			'foo',
			'()',
			'(a)',
			'(1 2 3)',
			'(define (square x) (* x x))',
			"'x",
			"''x",
			"'(1 2)",
			',@(a b)',
			'#;a b',
			'#;(a b) c',
			"#;'(1 2) c",
			'(a . b)',
			'(1 2 . 3)',
			'(1 . ())',
			'(a . (b c))',
			'(a (b (c (d))))',
			'"a" a #t 42 1.5',
			'(a ; comment\n b)',
		];

		it.each(corpus)('no path addresses nothing — %j', (source) => {
			expect(orphanPaths(skimCons(source))).toStrictEqual([]);
		});

		it.each(corpus)('no node goes unlocated — %j', (source) => {
			expect(unlocatedPaths(skimCons(source))).toStrictEqual([]);
		});

		it.each(corpus)(
			'the result is JSON, round trip identical — %j',
			(source) => {
				const result = skimCons(source);

				// The round trip IS the assertion. structuredClone carries cycles, Maps
				// and undefined across, so it would pass on a tree JSON cannot express.
				// Held in a local because the directive must sit on the line it
				// disables, and the formatter is free to move an inline expression off
				// it.
				// eslint-disable-next-line unicorn/prefer-structured-clone -- see above
				const roundTripped: unknown = JSON.parse(JSON.stringify(result));

				expect(JSON.stringify(roundTripped)).toStrictEqual(
					JSON.stringify(result),
				);
			},
		);

		it.each(corpus)('a well-formed source reports nothing — %j', (source) => {
			expect(causes(skimCons(source))).toStrictEqual([]);
		});
	});

	describe('interfaces — frozen to the bottom', () => {
		it('the result is frozen', () => {
			expect(Object.isFrozen(skimCons('(a)'))).toBe(true);
		});

		it('the sequence is frozen', () => {
			expect(Object.isFrozen(skimCons('(a)').tree)).toBe(true);
		});

		it('a cell is frozen where it was made', () => {
			expect(Object.isFrozen(skimCons('(a b)').tree[0])).toBe(true);
		});

		it('an inner cell is frozen too', () => {
			expect(
				Object.isFrozen((skimCons('(a b)').tree[0] as unknown as unknown[])[1]),
			).toBe(true);
		});

		it('the index itself is frozen', () => {
			expect(Object.isFrozen(skimCons('(a)').spans)).toBe(true);
		});

		it('a span is frozen', () => {
			expect(Object.isFrozen(spanOf(skimCons('(a)'), '$.0'))).toBe(true);
		});

		it('the failures list is frozen', () => {
			expect(Object.isFrozen(skimCons('(a').failures)).toBe(true);
		});

		// `endOf` is the only code in this module that SYNTHESIZES a position
		// rather than copying one the seam measured, and a terminator's is the
		// only place its output is published. Nothing else here would see it
		// regress.
		it('a synthesized terminator is frozen to its positions', () => {
			expect(
				Object.isFrozen(spanOf(skimCons('(a b)'), '$.0.1.1')?.startPosition),
			).toBe(true);
		});

		it('a synthesized terminator carries the line and column of the car it follows', () => {
			expect(spanOf(skimCons('(a\n  b)'), '$.0.1.1')).toStrictEqual({
				start: 6,
				end: 6,
				startPosition: { line: 2, column: 3 },
				endPosition: { line: 2, column: 3 },
			});
		});

		it('the index has a null prototype', () => {
			expect(Object.getPrototypeOf(skimCons('(a)').spans)).toBeNull();
		});

		it('an unknown path is a miss, not an inherited member', () => {
			expect(
				(skimCons('(a)').spans as Record<string, unknown>)['toString'],
			).toBeUndefined();
		});
	});

	describe('exceptions — a dot where none can go', () => {
		it('a dot with nothing before it is refused', () => {
			expect(causes(skimCons('(. a)'))).toStrictEqual(['misplaced-dot']);
		});

		it('a dot with nothing before it still draws a list', () => {
			expect(skimCons('(. a)').tree).toStrictEqual([['a', null]]);
		});

		it('a dot with nothing after it is refused', () => {
			expect(causes(skimCons('(a . )'))).toStrictEqual(['misplaced-dot']);
		});

		it('a dot with nothing after it still draws a list', () => {
			expect(skimCons('(a . )').tree).toStrictEqual([['a', null]]);
		});

		it('a dot with two sexps after it is refused', () => {
			expect(causes(skimCons('(a . b c)'))).toStrictEqual(['misplaced-dot']);
		});

		it('a dot with two sexps after it folds proper, never migrating', () => {
			expect(skimCons('(a . b c)').tree).toStrictEqual(
				skimCons('(a b c)').tree,
			);
		});

		it('a second dot in one list is refused once', () => {
			expect(causes(skimCons('(a . b . c)'))).toStrictEqual(['misplaced-dot']);
		});

		it('a second dot is reported at the SECOND, not the first', () => {
			expect(skimCons('(a . b . c)').failures[0]?.span.start).toBe(7);
		});

		it('a spoiled frame folds proper', () => {
			expect(skimCons('(a . b . c)').tree).toStrictEqual(
				skimCons('(a b c)').tree,
			);
		});

		it('a dot at top level is refused', () => {
			expect(causes(skimCons('. a'))).toStrictEqual(['misplaced-dot']);
		});

		it('a dot at top level does not disturb what follows it', () => {
			expect(skimCons('. a').tree).toStrictEqual(['a']);
		});

		it('a refused dot points at its own character', () => {
			expect(skimCons('(a . )').failures[0]?.span).toMatchObject({
				start: 3,
				end: 4,
			});
		});

		it('a refused dot mints no address of its own', () => {
			expect(orphanPaths(skimCons('(a . b c)'))).toStrictEqual([]);
		});

		it('a refused dot leaves every node located', () => {
			expect(unlocatedPaths(skimCons('(a . b c)'))).toStrictEqual([]);
		});

		it('a refused dot places the terminator a proper fold needs', () => {
			expect(at(skimCons('(. a)'), '$.0.1')).toStrictEqual([4, 4]);
		});
	});

	describe('exceptions — the dot among the other prefix forms', () => {
		it('a quoted form can be a dotted tail', () => {
			expect(skimCons("(a . 'b)").tree).toStrictEqual([
				['a', ["'", ['b', null]]],
			]);
		});

		it('a quoted dotted tail locates every level', () => {
			const result = skimCons("(a . 'b)");

			expect([
				at(result, '$.0.1'),
				at(result, '$.0.1.0'),
				at(result, '$.0.1.1'),
				at(result, '$.0.1.1.0'),
				at(result, '$.0.1.1.1'),
			]).toStrictEqual([
				[5, 7],
				[5, 6],
				[6, 7],
				[6, 7],
				[7, 7],
			]);
		});

		it('a datum comment before the tail lets the next sexp be the tail', () => {
			expect(skimCons('(a . #;b c)').tree).toStrictEqual([['a', 'c']]);
		});

		it('a whole dotted form can be quoted', () => {
			expect(skimCons("'(a . b)").tree).toStrictEqual([
				["'", [['a', 'b'], null]],
			]);
		});

		it('a whole dotted form can be discarded', () => {
			expect(skimCons('#;(a . b) c').tree).toStrictEqual(['c']);
		});

		it('a discarded dotted form leaves no address behind', () => {
			expect(orphanPaths(skimCons('#;(a . b) c'))).toStrictEqual([]);
		});
	});

	describe('exceptions — a dot reached while a prefix waits', () => {
		it('a quote waiting at a dot is refused with it', () => {
			expect(failuresAt(skimCons("(12 ' . x)"))).toStrictEqual([
				'dangling-prefix@4',
				'misplaced-dot@6',
			]);
		});

		it('the quote never reaches past the dot, and the frame folds proper', () => {
			expect(skimCons("(12 ' . x)").tree).toStrictEqual([['12', ['x', null]]]);
		});

		it('a refused quote and dot leave the proper fold located', () => {
			const result = skimCons("(12 ' . x)");

			expect([
				at(result, '$.0'),
				at(result, '$.0.0'),
				at(result, '$.0.1'),
				at(result, '$.0.1.0'),
				at(result, '$.0.1.1'),
			]).toStrictEqual([
				[0, 10],
				[1, 3],
				[8, 9],
				[8, 9],
				[9, 9],
			]);
		});

		it('at top level the quote is refused and what follows stays bare', () => {
			const result = skimCons("' . x");

			expect([result.tree, failuresAt(result)]).toStrictEqual([
				['x'],
				['dangling-prefix@0', 'misplaced-dot@2'],
			]);
		});

		it('with no datum comment waiting, every waiting abbreviation is refused', () => {
			const result = skimCons("' ' . x");

			expect([result.tree, failuresAt(result)]).toStrictEqual([
				['x'],
				['dangling-prefix@0', 'dangling-prefix@2', 'misplaced-dot@4'],
			]);
		});

		it('a waiting unquote-splicing is refused at its own two characters', () => {
			expect(skimCons('(a ,@ . b)').failures[0]?.span).toMatchObject({
				start: 3,
				end: 5,
			});
		});

		it('a waiting quasiquote is refused with the dot', () => {
			const result = skimCons('(a ` . b)');

			expect([result.tree, failuresAt(result)]).toStrictEqual([
				[['a', ['b', null]]],
				['dangling-prefix@3', 'misplaced-dot@5'],
			]);
		});

		it('a waiting datum comment is refused and discards nothing', () => {
			const result = skimCons('(a #; . b c)');

			expect([result.tree, failuresAt(result)]).toStrictEqual([
				[['a', ['b', ['c', null]]]],
				['dangling-prefix@3', 'misplaced-dot@6'],
			]);
		});

		it('only the innermost waiting datum comment is refused; the outer one still discards', () => {
			const result = skimCons('#; #; . x y');

			expect([result.tree, failuresAt(result)]).toStrictEqual([
				['y'],
				['dangling-prefix@3', 'misplaced-dot@6'],
			]);
		});

		it('a quote inside a datum comment is refused beside it', () => {
			const result = skimCons("#; ' . x");

			expect([result.tree, failuresAt(result)]).toStrictEqual([
				['x'],
				['dangling-prefix@0', 'dangling-prefix@3', 'misplaced-dot@5'],
			]);
		});

		it('the refused dot takes the slot, so a later dot is reported, never dropped', () => {
			const result = skimCons("(a ' . b . c)");

			expect([result.tree, failuresAt(result)]).toStrictEqual([
				[['a', ['b', ['c', null]]]],
				['dangling-prefix@3', 'misplaced-dot@5', 'misplaced-dot@9'],
			]);
		});

		it('after a well-placed first dot, a waiting quote spoils the frame at the second', () => {
			const result = skimCons("(a . ' . b)");

			expect([result.tree, failuresAt(result)]).toStrictEqual([
				[['a', ['b', null]]],
				['dangling-prefix@5', 'misplaced-dot@7'],
			]);
		});

		it('an unclosed frame refuses the same way and still draws', () => {
			const result = skimCons("  x ( 12 ' . [");

			expect([result.tree, failuresAt(result)]).toStrictEqual([
				['x', ['12', [null, null]]],
				[
					'unclosed-list@4',
					'dangling-prefix@9',
					'misplaced-dot@11',
					'unclosed-list@13',
				],
			]);
		});

		it.skip('a quote below the waiting datum comment is not refused, and still takes the sexp after the dot', () => {
			const result = skimCons("' #; . x");

			expect([result.tree, failuresAt(result)]).toStrictEqual([
				[["'", ['x', null]]],
				['dangling-prefix@2', 'misplaced-dot@5'],
			]);
		});

		it.skip('a quote below the waiting datum comment inside a frame takes the sexp after the dot', () => {
			const result = skimCons("(a ' #; . b)");

			expect([result.tree, failuresAt(result)]).toStrictEqual([
				[['a', [["'", ['b', null]], null]]],
				['dangling-prefix@5', 'misplaced-dot@8'],
			]);
		});

		it.skip('a quote the datum comment left waiting is refused at a dot in its frame', () => {
			const result = skimCons("(x ' #; a . b)");

			expect([result.tree, failuresAt(result)]).toStrictEqual([
				[['x', ['b', null]]],
				['dangling-prefix@3', 'misplaced-dot@10'],
			]);
		});

		it.skip('a quote a discarded branch handed back is refused at a dot', () => {
			const result = skimCons("(a ' #; (b) . c)");

			expect([result.tree, failuresAt(result)]).toStrictEqual([
				[['a', ['c', null]]],
				['dangling-prefix@3', 'misplaced-dot@12'],
			]);
		});

		it('a prefix the frame captured is not waiting inside it', () => {
			expect(failuresAt(skimCons("'(a . b)"))).toStrictEqual([]);
		});

		it('a datum comment the frame captured is not waiting inside it', () => {
			const result = skimCons('#;(a . b) c');

			expect([result.tree, failuresAt(result)]).toStrictEqual([['c'], []]);
		});

		const strayDots = [
			"(12 ' . x)",
			"' . x",
			"' ' . x",
			'(a ,@ . b)',
			'(a #; . b c)',
			'#; #; . x y',
			"#; ' . x",
			"(a ' . b . c)",
			"(a . ' . b)",
			"  x ( 12 ' . [",
		];

		it.each(strayDots)('no path addresses nothing — %j', (source) => {
			expect(orphanPaths(skimCons(source))).toStrictEqual([]);
		});

		it.each(strayDots)('no node goes unlocated — %j', (source) => {
			expect(unlocatedPaths(skimCons(source))).toStrictEqual([]);
		});
	});

	describe('exceptions — an unclosed form still draws', () => {
		it('an unclosed list yields the elements it did reach', () => {
			expect(skimCons('(a b').tree).toStrictEqual([['a', ['b', null]]]);
		});

		it('an unclosed list reports one failure', () => {
			expect(causes(skimCons('(a b'))).toStrictEqual(['unclosed-list']);
		});

		it('an unclosed list points at its open delimiter alone', () => {
			expect(skimCons('(a b').failures[0]?.span.end).toBe(1);
		});

		it('an unclosed list spans its open delimiter through its last element', () => {
			expect(at(skimCons('(a bc'), '$.0')).toStrictEqual([0, 5]);
		});

		it('an unclosed list with one element reaches that element', () => {
			expect(at(skimCons('(a'), '$.0')).toStrictEqual([0, 2]);
		});

		it('a source with any failure is not ok', () => {
			expect(skimCons('(a b').ok).toBe(false);
		});

		it('one failure lands per open frame', () => {
			expect(skimCons('(((').failures).toHaveLength(3);
		});

		it('an empty unclosed frame folds to the empty list', () => {
			expect(skimCons('(').tree).toStrictEqual([null]);
		});

		it('every unclosed frame still reaches the tree', () => {
			expect(skimCons('(((').tree).toStrictEqual([[[null, null], null]]);
		});

		it('an unclosed dotted frame keeps its tail', () => {
			expect(skimCons('(a . b').tree).toStrictEqual([['a', 'b']]);
		});

		it('an unclosed dotted frame reports only the unclosed list', () => {
			expect(causes(skimCons('(a . b'))).toStrictEqual(['unclosed-list']);
		});

		it('a partially closed nest keeps the shape it reached', () => {
			expect(skimCons('(a (b)').tree).toStrictEqual([
				['a', [['b', null], null]],
			]);
		});
	});

	// WHY: a frame still open is completed as its close would complete it, so
	// a prefix its completed branch hands back, with nothing left to take it,
	// dangles — it is never carried up to wrap or discard the frame around it.
	describe('exceptions — an open branch is completed as its close would complete it', () => {
		it.skip('an open branch is wrapped by the quote it captured', () => {
			const result = skimCons("'(a");

			expect([result.tree, failuresAt(result)]).toStrictEqual([
				[["'", [['a', null], null]]],
				['unclosed-list@1'],
			]);
		});

		it.skip('a marker left over by a completed inner branch dangles, and the outer branch still draws', () => {
			const result = skimCons('(#;#;(a');

			expect([result.tree, failuresAt(result)]).toStrictEqual([
				[null],
				['unclosed-list@0', 'dangling-prefix@1', 'unclosed-list@5'],
			]);
		});

		it.skip('a quote left over by a completed inner branch dangles rather than quoting the outer', () => {
			const result = skimCons("(' #; (a");

			expect([result.tree, failuresAt(result)]).toStrictEqual([
				[null],
				['unclosed-list@0', 'dangling-prefix@1', 'unclosed-list@6'],
			]);
		});

		it.skip('a quote left over at the top level dangles', () => {
			const result = skimCons("' #; (a");

			expect([result.tree, failuresAt(result)]).toStrictEqual([
				[],
				['dangling-prefix@0', 'unclosed-list@5'],
			]);
		});

		it.skip('a marker captured by the outer of two open branches discards the completed outer', () => {
			const result = skimCons('#;((a');

			expect([result.tree, failuresAt(result)]).toStrictEqual([
				[],
				['unclosed-list@2', 'unclosed-list@3'],
			]);
		});
	});

	// WHY: every source the one-stack rule changes, through both halves of the
	// index's totality — a discarded branch whose captured stack mixes wraps
	// and a discard drops its keys under the path it was minted at.
	describe('exceptions — the index survives the one-stack rule', () => {
		const oneStack = [
			"'#;a b",
			"' #; a",
			"#;'a b",
			"(a ' #; . b)",
			"' #; ' a b",
			"#; ' #; a b c",
			"' #; #; a b c",
			"' #; (a b) c",
			"(' #; (a) b)",
			"(' #; a)",
			"' ) x",
			"' #; . x",
			"(x ' #; a . b)",
			"(a ' #; (b) . c)",
			'(#;#;(a',
			"(' #; (a",
			"' #; (a",
			'#;((a',
		];

		it.skip.each(oneStack)('no path addresses nothing — %j', (source) => {
			expect(orphanPaths(skimCons(source))).toStrictEqual([]);
		});

		it.skip.each(oneStack)('no node goes unlocated — %j', (source) => {
			expect(unlocatedPaths(skimCons(source))).toStrictEqual([]);
		});
	});

	describe('exceptions — a close with nothing to close', () => {
		it('a lone close yields no tree', () => {
			expect(skimCons(')').tree).toStrictEqual([]);
		});

		it('a lone close names its cause', () => {
			expect(causes(skimCons(')'))).toStrictEqual(['unexpected-close']);
		});

		it('three lone closes yield three failures', () => {
			expect(skimCons(')))').failures).toHaveLength(3);
		});

		it('a stray close does not disturb the forms around it', () => {
			expect(skimCons('(a) ) (b)').tree).toStrictEqual([
				['a', null],
				['b', null],
			]);
		});
	});

	describe('exceptions — a mismatched delimiter', () => {
		it('a square bracket closed by its own kind reports nothing', () => {
			expect(skimCons('[a]').ok).toBe(true);
		});

		it('a square bracket closed by a paren is a mismatch', () => {
			expect(causes(skimCons('[a)'))).toStrictEqual(['delimiter-mismatch']);
		});

		it('a mismatched close reports one failure, not two', () => {
			expect(causes(skimCons('(a]'))).toStrictEqual(['delimiter-mismatch']);
		});

		it('a mismatched close still closes the branch', () => {
			expect(skimCons('(a]').tree).toStrictEqual([['a', null]]);
		});
	});

	describe('exceptions — a prefix with nothing after it', () => {
		it('a trailing quote names its cause', () => {
			expect(causes(skimCons("'"))).toStrictEqual(['dangling-prefix']);
		});

		it('a trailing datum comment names the same cause', () => {
			expect(causes(skimCons('#;'))).toStrictEqual(['dangling-prefix']);
		});

		it('a dangling prefix leaves nothing in the tree', () => {
			expect(skimCons("(a ')").tree).toStrictEqual([['a', null]]);
		});

		it('a prefix still pending when its frame closes is reported', () => {
			expect(causes(skimCons("(a ')"))).toStrictEqual(['dangling-prefix']);
		});
	});

	describe('exceptions — lexical failures reach the caller', () => {
		it('an unterminated string is reported', () => {
			expect(skimCons('"foo').failures[0]?.cause).toBe('unterminated-string');
		});

		it('an invalid escape is reported', () => {
			expect(skimCons(String.raw`"a\qb"`).failures[0]?.cause).toBe(
				'invalid-escape',
			);
		});

		it('an unreadable token is reported', () => {
			expect(skimCons('1.2.3').failures[0]?.cause).toBe('unreadable-token');
		});

		it('a lexical and a structural failure arrive in source order', () => {
			expect(skimCons('(foo "bar)').failures[0]?.cause).toBe('unclosed-list');
		});

		it('both failures arrive, not one', () => {
			expect(skimCons('(foo "bar)').failures).toHaveLength(2);
		});
	});

	describe('exceptions — the index survives every refusal', () => {
		const wrecked = [
			'(',
			'(((',
			')',
			')))',
			'(a b',
			'(a (b)',
			'(a]',
			"'",
			'#;',
			"(a ')",
			'(. a)',
			'(a . )',
			'(a . b c)',
			'(a . b . c)',
			'. a',
			'(a . b',
			'"foo',
			'1.2.3',
			'(foo "bar)',
			"#;'(1 2",
		];

		it.each(wrecked)('no path addresses nothing — %j', (source) => {
			expect(orphanPaths(skimCons(source))).toStrictEqual([]);
		});

		it.each(wrecked)('no node goes unlocated — %j', (source) => {
			expect(unlocatedPaths(skimCons(source))).toStrictEqual([]);
		});

		it.each(wrecked)('the result is still JSON — %j', (source) => {
			const result = skimCons(source);

			// The round trip IS the assertion. structuredClone carries cycles, Maps
			// and undefined across, so it would pass on a tree JSON cannot express.
			// Held in a local because the directive must sit on the line it disables,
			// and the formatter is free to move an inline expression off it.
			// eslint-disable-next-line unicorn/prefer-structured-clone -- see above
			const roundTripped: unknown = JSON.parse(JSON.stringify(result));

			expect(JSON.stringify(roundTripped)).toStrictEqual(
				JSON.stringify(result),
			);
		});

		it.each(wrecked)(
			'the tree is present beside the failures — %j',
			(source) => {
				expect(Array.isArray(skimCons(source).tree)).toBe(true);
			},
		);
	});

	describe('simple — a realistic snippet', () => {
		it('a quoted list inside a call keeps both shapes', () => {
			expect(skimCons("(display '(1 2))").tree).toStrictEqual([
				['display', [["'", [['1', ['2', null]], null]], null]],
			]);
		});

		it('an association list is pairs all the way down', () => {
			expect(skimCons('((a . 1) (b . 2))').tree).toStrictEqual([
				[
					['a', '1'],
					[['b', '2'], null],
				],
			]);
		});

		it('a realistic snippet reports nothing wrong', () => {
			expect(skimCons('(define (square x) (* x x))').failures).toStrictEqual(
				[],
			);
		});
	});
});
