// cspell:ignore skimming sexp sexps quasiquote unquote datums

import { describe, expect, it } from 'vitest';

import skim from '../skim.js';

/**
 * Every path in the index that addresses nothing in the tree.
 *
 * `types.ts` says every sexp in the tree has an entry; this is the converse,
 * which nothing else here checks and which a view walking `spans` to underline
 * what it drew depends on completely.
 */
function orphanPaths(result: ReturnType<typeof skim>): readonly string[] {
	return Object.keys(result.spans).filter((path) => {
		let node: unknown = result.tree;

		for (const index of path.split('.').slice(1)) {
			node = Array.isArray(node) ? node[Number(index)] : undefined;
		}

		return node === undefined;
	});
}

/** Every failure as `cause@start`, in the order reported. */
function failuresAt(result: ReturnType<typeof skim>): readonly string[] {
	return result.failures.map(
		(failure) => `${failure.cause}@${failure.span.start}`,
	);
}

describe('skim', () => {
	describe('zero — nothing to skim', () => {
		it('empty source → an empty tree', () => {
			expect(skim('').tree).toStrictEqual([]);
		});

		it('empty source → no spans', () => {
			expect(Object.keys(skim('').spans)).toStrictEqual([]);
		});

		it('empty source → no failures', () => {
			expect(skim('').failures).toStrictEqual([]);
		});

		it('empty source → ok', () => {
			expect(skim('').ok).toBe(true);
		});

		it('whitespace only → an empty tree', () => {
			expect(skim('  \n\t ').tree).toStrictEqual([]);
		});
	});

	describe('zero — a call that is not a skim', () => {
		it('a number source throws', () => {
			expect(() => skim(42 as unknown as string)).toThrow(TypeError);
		});

		it('an undefined source throws', () => {
			expect(() => skim(undefined as unknown as string)).toThrow(TypeError);
		});

		it('a token array source throws', () => {
			expect(() => skim([] as unknown as string)).toThrow(TypeError);
		});

		it('the throw names this module, not the seam it delegates to', () => {
			expect(() => skim(42 as unknown as string)).toThrow(/^skim:/);
		});
	});

	describe('one — a single leaf', () => {
		it('a lone symbol is one leaf at the top level', () => {
			expect(skim('foo').tree).toStrictEqual(['foo']);
		});

		it('an integer keeps its text, not its value', () => {
			expect(skim('42').tree).toStrictEqual(['42']);
		});

		it('a decimal keeps the text it was written with', () => {
			expect(skim('-.5').tree).toStrictEqual(['-.5']);
		});

		it('a boolean is its two characters', () => {
			expect(skim('#t').tree).toStrictEqual(['#t']);
		});

		it("a leaf's span covers exactly its own text", () => {
			expect(skim('foo').spans['$.0']?.end).toBe(3);
		});

		it("a leaf's span starts where the text does", () => {
			expect(skim('  foo').spans['$.0']?.start).toBe(2);
		});

		it('a span carries a one-based line', () => {
			expect(skim('foo').spans['$.0']?.startPosition.line).toBe(1);
		});

		it('a span carries a zero-based column', () => {
			expect(skim('foo').spans['$.0']?.startPosition.column).toBe(0);
		});

		it('a leaf narrows by testing the string case positively', () => {
			expect(typeof skim('foo').tree[0]).toBe('string');
		});
	});

	describe('one — a single branch', () => {
		it('the empty list is an empty array', () => {
			expect(skim('()').tree).toStrictEqual([[]]);
		});

		it('a one-element list is a one-element array', () => {
			expect(skim('(a)').tree).toStrictEqual([['a']]);
		});

		it("a branch's span opens at its open delimiter", () => {
			expect(skim('(a)').spans['$.0']?.start).toBe(0);
		});

		it("a branch's span closes after its close delimiter", () => {
			expect(skim('(a)').spans['$.0']?.end).toBe(3);
		});

		it('an element is addressed under its branch', () => {
			expect(skim('(a)').spans['$.0.0']?.start).toBe(1);
		});

		it('a branch is not a string', () => {
			expect(typeof skim('(a)').tree[0]).not.toBe('string');
		});
	});

	describe('many — sequence and nesting', () => {
		it('a flat list keeps its elements in written order', () => {
			expect(skim('(1 2 3)').tree).toStrictEqual([['1', '2', '3']]);
		});

		it('the outer array is the source, never a form in it', () => {
			expect(skim('1 2 3').tree).toStrictEqual(['1', '2', '3']);
		});

		it('a nested list is a nested array', () => {
			expect(skim('(a (b c) d)').tree).toStrictEqual([['a', ['b', 'c'], 'd']]);
		});

		it('two top-level forms are two entries', () => {
			expect(skim('(a) (b)').tree).toStrictEqual([['a'], ['b']]);
		});

		it('a path indexes into a nested branch', () => {
			expect(skim('(a (b c))').spans['$.0.1.1']?.start).toBe(6);
		});

		it('every branch on the way down is addressed', () => {
			expect(skim('(a (b c))').spans['$.0.1']?.end).toBe(8);
		});

		it('the second top-level form is addressed at index one', () => {
			expect(skim('(a) (b)').spans['$.1']?.start).toBe(4);
		});

		it('nesting five deep resolves to the innermost leaf', () => {
			expect(skim('(((((x)))))').spans['$.0.0.0.0.0.0']?.start).toBe(5);
		});
	});

	describe('boundaries — a leaf is the source, verbatim', () => {
		it('a string literal keeps its quotes', () => {
			expect(skim('"hi"').tree).toStrictEqual(['"hi"']);
		});

		it('a string literal keeps its escape characters undecoded', () => {
			expect(skim(String.raw`"a\nb"`).tree).toStrictEqual([String.raw`"a\nb"`]);
		});

		it('a symbol and a same-spelled string do not collide', () => {
			expect(skim('(hi "hi")').tree).toStrictEqual([['hi', '"hi"']]);
		});

		it('a string holding a parenthesis does not open a branch', () => {
			expect(skim('("(")').tree).toStrictEqual([['"("']]);
		});

		it('a multi-line string is one leaf', () => {
			expect(skim('"a\nb"').tree).toStrictEqual(['"a\nb"']);
		});
	});

	describe('boundaries — what carries no shape', () => {
		it('a line comment leaves nothing behind', () => {
			expect(skim('; a note').tree).toStrictEqual([]);
		});

		it('a block comment leaves nothing behind', () => {
			expect(skim('#| a note |#').tree).toStrictEqual([]);
		});

		it('a comment between elements does not become one', () => {
			expect(skim('(a ; note\nb)').tree).toStrictEqual([['a', 'b']]);
		});

		it('brackets skim the same as parentheses', () => {
			expect(skim('[1 2]').tree).toStrictEqual([['1', '2']]);
		});

		it('a dot is an ordinary leaf', () => {
			expect(skim('(1 2 . 3)').tree).toStrictEqual([['1', '2', '.', '3']]);
		});

		it('a dot at top level is a leaf, not a failure', () => {
			expect(skim('.').failures).toStrictEqual([]);
		});

		it('a lone dot is an ordinary leaf', () => {
			expect(skim('.').tree).toStrictEqual(['.']);
		});
	});

	describe('boundaries — abbreviations keep the character typed', () => {
		it('quote wraps the sexp after it', () => {
			expect(skim("'x").tree).toStrictEqual([["'", 'x']]);
		});

		it('quote does not expand to the symbol', () => {
			expect(skim("'x").tree).not.toStrictEqual([['quote', 'x']]);
		});

		it('quote before a list wraps the branch', () => {
			expect(skim("'(1 2)").tree).toStrictEqual([["'", ['1', '2']]]);
		});

		it('quasiquote keeps its backtick', () => {
			expect(skim('`x').tree).toStrictEqual([['`', 'x']]);
		});

		it('unquote keeps its comma', () => {
			expect(skim(',x').tree).toStrictEqual([[',', 'x']]);
		});

		it('unquote-splicing keeps both characters', () => {
			expect(skim(',@x').tree).toStrictEqual([[',@', 'x']]);
		});

		it('stacked abbreviations nest outermost first', () => {
			expect(skim("''x").tree).toStrictEqual([["'", ["'", 'x']]]);
		});

		it("an abbreviation's span reaches the sexp it wraps", () => {
			expect(skim("'(1 2)").spans['$.0']?.end).toBe(6);
		});

		it('the wrapped sexp is addressed at index one', () => {
			expect(skim("'x").spans['$.0.1']?.start).toBe(1);
		});
	});

	describe('boundaries — the datum comment discards', () => {
		it('a commented leaf does not reach the tree', () => {
			expect(skim('#;a b').tree).toStrictEqual(['b']);
		});

		it('a commented list discards the whole branch', () => {
			expect(skim('#;(a b) c').tree).toStrictEqual(['c']);
		});

		it('a commented element leaves its siblings', () => {
			expect(skim('(a #;b c)').tree).toStrictEqual([['a', 'c']]);
		});

		it('a discarded sexp leaves no span behind', () => {
			expect(skim('#;a b').spans['$.1']).toBeUndefined();
		});

		it("a discarded BRANCH takes its contents' spans with it", () => {
			expect(orphanPaths(skim('#;(a b c) (d)'))).toStrictEqual([]);
		});

		it('a discarded branch nested in a form leaves no orphan', () => {
			expect(orphanPaths(skim('(x #;(a b) y)'))).toStrictEqual([]);
		});

		it('a discarded quoted form leaves no orphan', () => {
			expect(orphanPaths(skim("#;'(1 2) x"))).toStrictEqual([]);
		});

		it('an unclosed commented form is completed, so it is discarded', () => {
			expect(skim('#;(a').tree).toStrictEqual([]);
		});

		it('the surviving sexp is addressed at index zero', () => {
			expect(skim('#;a b').spans['$.0']?.start).toBe(4);
		});

		it('a marker before an abbreviation discards the whole quoted form', () => {
			expect(skim("#;'(1 2) x").tree).toStrictEqual(['x']);
		});

		it('two markers discard two sexps', () => {
			expect(skim('#;#;a b').tree).toStrictEqual([]);
		});

		it('commenting out a broken form does not hide that it is broken', () => {
			expect(skim('#;(a').failures[0]?.cause).toBe('unclosed-list');
		});
	});

	// WHY: the five prefixes share ONE stack, popped from the top — an
	// abbreviation wraps and the cascade goes on, a datum comment discards and
	// stops — the reader's rule (`../reading/build.ts` § applyPending). Every row
	// but the guards reads otherwise on two lists, where a waiting marker
	// discards the sexp together with every waiting abbreviation.
	describe('boundaries — prefixes wait on one stack, in the order written', () => {
		it('a quote reaches past a datum comment to the sexp after it', () => {
			expect(skim("'#;a b").tree).toStrictEqual([["'", 'b']]);
		});

		it('the quote that reached past reports nothing', () => {
			expect(skim("'#;a b").failures).toStrictEqual([]);
		});

		it('the quote that reached past spans from itself through its operand', () => {
			const result = skim("'#;a b");

			expect([
				result.spans['$.0'],
				result.spans['$.0.0'],
				result.spans['$.0.1'],
			]).toMatchObject([
				{ start: 0, end: 6 },
				{ start: 0, end: 1 },
				{ start: 5, end: 6 },
			]);
		});

		it('a quote left with nothing after the comment dangles', () => {
			const result = skim("' #; a");

			expect([result.tree, failuresAt(result)]).toStrictEqual([
				[],
				['dangling-prefix@0'],
			]);
		});

		it('the quotes above a comment are spent on the sexp it discards', () => {
			expect(skim("' #; ' a b").tree).toStrictEqual([["'", 'b']]);
		});

		it('the innermost comment takes the first sexp, not the outermost', () => {
			expect(skim("#; ' #; a b c").tree).toStrictEqual(['c']);
		});

		it('a quote waits past two comments', () => {
			expect(skim("' #; #; a b c").tree).toStrictEqual([["'", 'c']]);
		});

		it('a discarded branch hands the quote below its comment back', () => {
			expect(skim("' #; (a b) c").tree).toStrictEqual([["'", 'c']]);
		});

		it('a discarded branch handing a quote back leaves no orphan', () => {
			expect(orphanPaths(skim("' #; (a b) c"))).toStrictEqual([]);
		});

		it('a branch hands a quote back inside its parent', () => {
			expect(skim("(' #; (a) b)").tree).toStrictEqual([[["'", 'b']]]);
		});

		it('a quote handed back with nothing left in its frame dangles', () => {
			const result = skim("(' #; a)");

			expect([result.tree, failuresAt(result)]).toStrictEqual([
				[[]],
				['dangling-prefix@1'],
			]);
		});

		it('a marker before a quote still discards the quoted sexp', () => {
			expect(skim("#;'a b").tree).toStrictEqual(['b']);
		});

		it('an outer marker takes the branch after the one the inner discarded', () => {
			expect(skim('#;#;(a)(b) c').tree).toStrictEqual(['c']);
		});

		it.each(["#;'a b", "#; ' #; a b c", "' #; ' a b", "' #; #; a b c"])(
			'a sexp the cascade discards leaves no wrapper address behind — %j',
			(source) => {
				expect(orphanPaths(skim(source))).toStrictEqual([]);
			},
		);

		it('a quote before a stray close still takes the sexp after it', () => {
			const result = skim("' ) x");

			expect([result.tree, failuresAt(result)]).toStrictEqual([
				[["'", 'x']],
				['unexpected-close@2'],
			]);
		});
	});

	describe('interfaces — the JSON guarantee', () => {
		it('the tree round-trips through JSON unchanged', () => {
			const { tree } = skim('(define (square x) (* x x))');

			// The JSON round-trip IS the assertion. structuredClone carries cycles,
			// Maps and undefined across, so it would pass on a tree JSON cannot
			// express — taking the rule's advice would delete what is being tested.
			// eslint-disable-next-line unicorn/prefer-structured-clone -- see above
			expect(JSON.parse(JSON.stringify(tree))).toStrictEqual(tree);
		});

		it('the whole result round-trips as JSON text', () => {
			const result = skim('(a "b" #t)');

			// The wire form is what "publishes JSON" means. Object identity is a
			// separate property and deliberately not asserted here: `spans` is built
			// on a null prototype, and JSON.parse returns it with Object.prototype
			// restored, so toStrictEqual over the whole result would be comparing
			// prototypes rather than published values.
			// eslint-disable-next-line unicorn/prefer-structured-clone -- see above
			expect(JSON.stringify(JSON.parse(JSON.stringify(result)))).toBe(
				JSON.stringify(result),
			);
		});

		it('the failures list survives the round-trip', () => {
			const { failures } = skim('(a');

			// eslint-disable-next-line unicorn/prefer-structured-clone -- as above
			expect(JSON.parse(JSON.stringify(failures))).toStrictEqual(failures);
		});

		it('every published path addresses a sexp that is in the tree', () => {
			expect(
				orphanPaths(skim('(define (square x) (* x x)) #;(dead) 42')),
			).toStrictEqual([]);
		});

		it('the spans index survives the round-trip, entry for entry', () => {
			const { spans } = skim('(a)');

			// Object.entries, because the index has no prototype to compare.
			// eslint-disable-next-line unicorn/prefer-structured-clone -- as above
			const wire = JSON.parse(JSON.stringify(spans)) as Record<string, unknown>;

			expect(Object.entries(wire)).toStrictEqual(Object.entries(spans));
		});

		it('the result is frozen', () => {
			expect(Object.isFrozen(skim('(a)'))).toBe(true);
		});

		it('the tree is frozen', () => {
			expect(Object.isFrozen(skim('(a)').tree)).toBe(true);
		});

		it('a branch is frozen', () => {
			expect(Object.isFrozen(skim('(a)').tree[0])).toBe(true);
		});

		it('the spans index is frozen', () => {
			expect(Object.isFrozen(skim('(a)').spans)).toBe(true);
		});

		it('a span is frozen', () => {
			expect(Object.isFrozen(skim('(a)').spans['$.0'])).toBe(true);
		});

		it('the failures list is frozen', () => {
			expect(Object.isFrozen(skim('(a').failures)).toBe(true);
		});

		it("a failure's position is frozen to the bottom", () => {
			expect(Object.isFrozen(skim('(a').failures[0]?.span.startPosition)).toBe(
				true,
			);
		});

		it("a span's position is frozen to the bottom", () => {
			expect(Object.isFrozen(skim('(a)').spans['$.0']?.startPosition)).toBe(
				true,
			);
		});

		it('an unknown path is a miss, not an inherited member', () => {
			expect(skim('(a)').spans['toString']).toBeUndefined();
		});
	});

	describe('exceptions — an unclosed form still draws', () => {
		it('an unclosed list yields the elements it did reach', () => {
			expect(skim('(a b').tree).toStrictEqual([['a', 'b']]);
		});

		it('an unclosed list reports one failure', () => {
			expect(skim('(a b').failures).toHaveLength(1);
		});

		it('an unclosed list names its cause', () => {
			expect(skim('(a b').failures[0]?.cause).toBe('unclosed-list');
		});

		it('an unclosed list points at its open delimiter alone', () => {
			expect(skim('(a b').failures[0]?.span.end).toBe(1);
		});

		it('a source with any failure is not ok', () => {
			expect(skim('(a b').ok).toBe(false);
		});

		it('one failure lands per open frame', () => {
			expect(skim('(((').failures).toHaveLength(3);
		});

		it('every unclosed frame still reaches the tree', () => {
			expect(skim('(((').tree).toStrictEqual([[[[]]]]);
		});

		it('a partially closed nest keeps the shape it reached', () => {
			expect(skim('(a (b)').tree).toStrictEqual([['a', ['b']]]);
		});
	});

	// WHY: a frame still open is completed as its close would complete it, so
	// a prefix its completed branch hands back, with nothing left to take it,
	// dangles — it is never carried up to wrap or discard the frame around it.
	describe('exceptions — an open branch is completed as its close would complete it', () => {
		it('an open branch is wrapped by the quote it captured', () => {
			const result = skim("'(a");

			expect([result.tree, failuresAt(result)]).toStrictEqual([
				[["'", ['a']]],
				['unclosed-list@1'],
			]);
		});

		it('a marker left over by a completed inner branch dangles, and the outer branch still draws', () => {
			const result = skim('(#;#;(a');

			expect([result.tree, failuresAt(result)]).toStrictEqual([
				[[]],
				['unclosed-list@0', 'dangling-prefix@1', 'unclosed-list@5'],
			]);
		});

		it('a quote left over by a completed inner branch dangles rather than quoting the outer', () => {
			const result = skim("(' #; (a");

			expect([result.tree, failuresAt(result)]).toStrictEqual([
				[[]],
				['unclosed-list@0', 'dangling-prefix@1', 'unclosed-list@6'],
			]);
		});

		it('a quote left over at the top level dangles', () => {
			const result = skim("' #; (a");

			expect([result.tree, failuresAt(result)]).toStrictEqual([
				[],
				['dangling-prefix@0', 'unclosed-list@5'],
			]);
		});

		it('a marker captured by the outer of two open branches discards the completed outer', () => {
			const result = skim('#;((a');

			expect([result.tree, failuresAt(result)]).toStrictEqual([
				[],
				['unclosed-list@2', 'unclosed-list@3'],
			]);
		});

		it.each(["(' #; (a", '(#;#;(a', "' #; (a"])(
			'every published path addresses a sexp in the tree — %j',
			(source) => {
				expect(orphanPaths(skim(source))).toStrictEqual([]);
			},
		);
	});

	describe('exceptions — a close with nothing to close', () => {
		it('a lone close yields no tree', () => {
			expect(skim(')').tree).toStrictEqual([]);
		});

		it('a lone close names its cause', () => {
			expect(skim(')').failures[0]?.cause).toBe('unexpected-close');
		});

		it('three lone closes yield three failures', () => {
			expect(skim(')))').failures).toHaveLength(3);
		});

		it('a stray close does not disturb the forms around it', () => {
			expect(skim('(a) ) (b)').tree).toStrictEqual([['a'], ['b']]);
		});
	});

	describe('exceptions — a mismatched delimiter', () => {
		it('a mismatched close reports one failure, not two', () => {
			expect(skim('(a]').failures).toHaveLength(1);
		});

		it('a mismatched close names its cause', () => {
			expect(skim('(a]').failures[0]?.cause).toBe('delimiter-mismatch');
		});

		it('a mismatched close still closes the branch', () => {
			expect(skim('(a]').tree).toStrictEqual([['a']]);
		});
	});

	describe('exceptions — a prefix with nothing after it', () => {
		it('a trailing quote names its cause', () => {
			expect(skim("'").failures[0]?.cause).toBe('dangling-prefix');
		});

		it('a trailing datum comment names the same cause', () => {
			expect(skim('#;').failures[0]?.cause).toBe('dangling-prefix');
		});

		it('a dangling prefix leaves nothing in the tree', () => {
			expect(skim("(a ')").tree).toStrictEqual([['a']]);
		});

		it('a prefix still pending when its frame closes is reported', () => {
			expect(skim("(a ')").failures[0]?.cause).toBe('dangling-prefix');
		});
	});

	describe('exceptions — lexical failures reach the caller', () => {
		it('an unterminated string is reported', () => {
			expect(skim('"foo').failures[0]?.cause).toBe('unterminated-string');
		});

		it('an unterminated string does not also open a list', () => {
			expect(skim('"foo (bar').failures).toHaveLength(1);
		});

		it('an invalid escape is reported', () => {
			expect(skim(String.raw`"a\qb"`).failures[0]?.cause).toBe(
				'invalid-escape',
			);
		});

		it('an unreadable token is reported', () => {
			expect(skim('1.2.3').failures[0]?.cause).toBe('unreadable-token');
		});

		it('an unterminated block comment is reported', () => {
			expect(skim('#| a').failures[0]?.cause).toBe(
				'unterminated-block-comment',
			);
		});

		it('a lexical and a structural failure arrive in source order', () => {
			expect(skim('(foo "bar)').failures[0]?.cause).toBe('unclosed-list');
		});

		it('both failures arrive, not one', () => {
			expect(skim('(foo "bar)').failures).toHaveLength(2);
		});
	});

	describe('simple — a realistic snippet', () => {
		it('a definition skims to the tree it draws as', () => {
			expect(skim('(define (square x) (* x x))').tree).toStrictEqual([
				['define', ['square', 'x'], ['*', 'x', 'x']],
			]);
		});

		it('a quoted list inside a call keeps both shapes', () => {
			expect(skim("(display '(1 2))").tree).toStrictEqual([
				['display', ["'", ['1', '2']]],
			]);
		});

		it('a realistic snippet reports nothing wrong', () => {
			expect(skim('(define (square x) (* x x))').failures).toStrictEqual([]);
		});
	});

	describe('spans — every address a form owns', () => {
		it('a bracketed branch closes by its own kind without a failure', () => {
			expect(skim('[a b]').failures).toStrictEqual([]);
		});

		it("a leaf's span ends at a line and column", () => {
			expect(skim('foo').spans['$.0']?.endPosition).toStrictEqual({
				line: 1,
				column: 3,
			});
		});

		it("a quoted branch's contents are addressed inside the quote", () => {
			expect(skim("'(a b)").spans['$.0.1.0']?.start).toBe(2);
		});

		it('a discarded branch leaves the spans of the sexps around it', () => {
			expect(
				Object.keys(skim('a #;(b c) d').spans).toSorted((a, b) =>
					a.localeCompare(b),
				),
			).toStrictEqual(['$.0', '$.1']);
		});

		it('an unclosed list spans from its open delimiter through the last sexp it reached', () => {
			expect([
				skim('(a b').spans['$.0']?.start,
				skim('(a b').spans['$.0']?.end,
			]).toStrictEqual([0, 4]);
		});
	});
});
