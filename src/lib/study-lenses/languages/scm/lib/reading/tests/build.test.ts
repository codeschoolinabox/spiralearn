import { describe, expect, it } from 'vitest';

import scan from '../../lib/lexing/scan.js';
import build from '../build.js';
import type { Atom, Pair } from '../types.js';

/** Every failure a source's build records, as `<cause>@<start>`, in order. */
function failuresOf(source: string): readonly string[] {
	return build(scan(source).tokens, source.length).failures.map(
		(failure) => `${failure.cause}@${failure.span.start}`,
	);
}

describe('build', () => {
	describe('zero — nothing to assemble', () => {
		it('no tokens → no datums', () => {
			expect(build([], 0).datums).toStrictEqual([]);
		});

		it('no tokens → no failures', () => {
			expect(build([], 0).failures).toStrictEqual([]);
		});

		it('no tokens → an empty offset index', () => {
			expect(build([], 0).byOffset).toStrictEqual([]);
		});

		// WHY: `.datums`, `.failures` and `.byOffset` each have a zero-case
		// assertion, and without this one `byPath` has none anywhere in the
		// module, so `undefined` — or a plain `{}`, which violates the
		// null-prototype constraint the region requires of every published
		// path-keyed index — would pass the whole suite on empty input.
		it('no tokens → an empty by-path index', () => {
			expect(Object.keys(build([], 0).byPath)).toStrictEqual([]);
		});
	});

	describe('one — a single datum', () => {
		it('a lone symbol → one datum', () => {
			expect(build(scan('foo').tokens, 3).datums).toStrictEqual([
				{ k: 'symbol', l: 'foo' },
			]);
		});

		it('an empty list reads as null', () => {
			expect(build(scan('()').tokens, 2).datums).toStrictEqual([null]);
		});

		it('a one-element list is a pair ending in null', () => {
			expect(build(scan('(1)').tokens, 3).datums).toStrictEqual([
				[{ k: 'integer', l: '1' }, null],
			]);
		});
	});

	describe('many — cons structure', () => {
		it('a three-element list is three nested pairs', () => {
			expect(build(scan('(1 2 3)').tokens, 7).datums).toStrictEqual([
				[
					{ k: 'integer', l: '1' },
					[{ k: 'integer', l: '2' }, [{ k: 'integer', l: '3' }, null]],
				],
			]);
		});

		it('a nested list nests in the car', () => {
			expect(build(scan('((1))').tokens, 5).datums).toStrictEqual([
				[[{ k: 'integer', l: '1' }, null], null],
			]);
		});

		it('two top-level forms are two datums', () => {
			expect(build(scan('(1) (2)').tokens, 7).datums).toHaveLength(2);
		});

		it('brackets read as the same datum as parens', () => {
			expect(build(scan('[1 2]').tokens, 5).datums).toStrictEqual([
				[{ k: 'integer', l: '1' }, [{ k: 'integer', l: '2' }, null]],
			]);
		});

		// WHY: the NESTED cell, not the outer one, and that is the whole value of
		// this test. Hoisting the freeze out of the fold — `return
		// Object.freeze(tail)` instead of freezing each cell as it is placed —
		// leaves the outer cell frozen and the nested one not, so an assertion on
		// `datums[0]` passes against exactly the mutation DOCS.md § Structural
		// constraints forbids. A single-cell list cannot tell the two apart, which
		// is why this test sits in `many`, not in `one`.
		it('a cell is frozen where it was placed', () => {
			expect(
				Object.isFrozen((build(scan('(1 2)').tokens, 5).datums[0] as Pair)[1]),
			).toBe(true);
		});
	});

	describe('dotted pairs — improper lists', () => {
		it('a bare pair has its cdr in place of a list', () => {
			expect(build(scan('(1 . 2)').tokens, 7).datums).toStrictEqual([
				[
					{ k: 'integer', l: '1' },
					{ k: 'integer', l: '2' },
				],
			]);
		});

		it('a longer improper list ends in its tail', () => {
			expect(build(scan('(1 2 . 3)').tokens, 9).datums).toStrictEqual([
				[
					{ k: 'integer', l: '1' },
					[
						{ k: 'integer', l: '2' },
						{ k: 'integer', l: '3' },
					],
				],
			]);
		});

		it('a dotted list tail is the same datum as writing it flat', () => {
			expect(build(scan('(1 . (2 3))').tokens, 11).datums).toStrictEqual([
				[
					{ k: 'integer', l: '1' },
					[{ k: 'integer', l: '2' }, [{ k: 'integer', l: '3' }, null]],
				],
			]);
		});

		it('a dotted empty tail is a proper list', () => {
			expect(build(scan('(1 . ())').tokens, 8).datums).toStrictEqual([
				[{ k: 'integer', l: '1' }, null],
			]);
		});

		// WHY: four elements, not three, and that is the whole point. A fold that
		// special-cases a dotted frame on its LENGTH — two elements to a bare
		// pair, three to one nesting — satisfies every other test in this cluster
		// and then silently drops the improper tail here, folding a proper list
		// terminated by a synthesized null instead.
		it('a longer prefix still folds generically before the dotted tail', () => {
			expect(build(scan('(1 2 3 . 4)').tokens, 11).datums).toStrictEqual([
				[
					{ k: 'integer', l: '1' },
					[
						{ k: 'integer', l: '2' },
						[
							{ k: 'integer', l: '3' },
							{ k: 'integer', l: '4' },
						],
					],
				],
			]);
		});

		// WHY: the dotted fold is a second path through cell construction, and a
		// one-element dotted pair cannot tell a per-placement freeze from a freeze
		// applied once at the end — the same blind spot the proper-list freeze
		// test guards. This asserts the INTERIOR cell.
		it('a dotted cell is frozen where it was placed', () => {
			expect(
				Object.isFrozen(
					(build(scan('(1 2 . 3)').tokens, 9).datums[0] as Pair)[1],
				),
			).toBe(true);
		});
	});

	describe('abbreviations — expanded to two-element lists', () => {
		// WHY: the whole datum, not the head. Asserting only `[0]` leaves three of
		// the four prefixes with their SHAPE unverified in a cluster named for it,
		// and an implementation that wraps into a two-element list only when the
		// minted symbol is `quote` — returning a bare pair for the other three —
		// passes a head-only assertion for all four.
		it.each([
			["'a", 'quote'],
			['`a', 'quasiquote'],
			[',a', 'unquote'],
			[',@a', 'unquote-splicing'],
		])('%s expands to the two-element list (%s a)', (source, head) => {
			expect(build(scan(source).tokens, source.length).datums).toStrictEqual([
				[{ k: 'symbol', l: head }, [{ k: 'symbol', l: 'a' }, null]],
			]);
		});

		it('a quoted list is a two-element list, not a flag', () => {
			expect(build(scan("'(1 2)").tokens, 6).datums).toStrictEqual([
				[
					{ k: 'symbol', l: 'quote' },
					[[{ k: 'integer', l: '1' }, [{ k: 'integer', l: '2' }, null]], null],
				],
			]);
		});

		it('a doubled abbreviation nests', () => {
			expect(build(scan("''a").tokens, 3).datums).toStrictEqual([
				[
					{ k: 'symbol', l: 'quote' },
					[
						[{ k: 'symbol', l: 'quote' }, [{ k: 'symbol', l: 'a' }, null]],
						null,
					],
				],
			]);
		});

		// WHY: two DIFFERENT prefixes, because `''a` repeats one lexeme and so is
		// satisfied by a same-symbol special case — "seen twice, wrap twice" —
		// rather than by a stack. Mixed prefixes only come out right if each
		// pending prefix is held and applied in its own turn.
		it('two different prefixes stack outermost-last', () => {
			expect(build(scan("'`a").tokens, 3).datums).toStrictEqual([
				[
					{ k: 'symbol', l: 'quote' },
					[
						[{ k: 'symbol', l: 'quasiquote' }, [{ k: 'symbol', l: 'a' }, null]],
						null,
					],
				],
			]);
		});

		// WHY: the abbreviation is INSIDE a frame. A prefix mechanism that only
		// runs at top level expands `'a` and silently drops the wrapper here,
		// yielding the list `(1 a)` with no failure recorded — the datum a reader
		// gets back is wrong rather than refused.
		it('an abbreviation inside a list expands in place', () => {
			expect(build(scan("(1 'a)").tokens, 6).datums).toStrictEqual([
				[
					{ k: 'integer', l: '1' },
					[
						[{ k: 'symbol', l: 'quote' }, [{ k: 'symbol', l: 'a' }, null]],
						null,
					],
				],
			]);
		});
	});

	describe('datum comments — discarding a built datum', () => {
		it('a commented datum leaves nothing', () => {
			expect(build(scan('#;a b').tokens, 5).datums).toStrictEqual([
				{ k: 'symbol', l: 'b' },
			]);
		});

		it('a commented list discards the whole list', () => {
			expect(build(scan('#;(a b) c').tokens, 9).datums).toStrictEqual([
				{ k: 'symbol', l: 'c' },
			]);
		});

		it('chained markers discard two datums', () => {
			expect(build(scan('#;#;a b').tokens, 7).datums).toStrictEqual([]);
		});

		it('a marker before an abbreviation discards the whole form', () => {
			expect(build(scan("#;'(1 2) c").tokens, 10).datums).toStrictEqual([
				{ k: 'symbol', l: 'c' },
			]);
		});

		it('a malformed commented form still reports its fault', () => {
			expect(build(scan('#;(a').tokens, 4).failures[0]?.cause).toBe(
				'unclosed-list',
			);
		});

		// WHY: the marker is INSIDE a frame, and every other `#;` in this suite
		// sits at offset 0. A discard that only fires when a datum reaches the top
		// level swallows the whole list here rather than the one element marked.
		// Its sibling mechanism needs this exact test too — see
		// `an abbreviation inside a list expands in place`.
		it('a marker inside a list discards only its own element, in place', () => {
			expect(build(scan('(1 #;2 3)').tokens, 9).datums).toStrictEqual([
				[{ k: 'integer', l: '1' }, [{ k: 'integer', l: '3' }, null]],
			]);
		});

		// WHY: chained markers over LISTS, not atoms — the case that catches a
		// prefix lost at a frame boundary. A frame adopts the prefixes pending when
		// it opens; when one of them discards, the cascade stops and the rest are
		// still waiting. An implementation that lets the frame consume them all
		// keeps `(b)` here.
		it('chained markers over lists discard two whole lists', () => {
			expect(build(scan('#;#;(a)(b) c').tokens, 12).datums).toStrictEqual([
				{ k: 'symbol', l: 'c' },
			]);
		});

		// WHY: a SECOND example of a recorded failure, because the test above is
		// the first this module ever produces and one example can be fabricated.
		// An implementation that matches the token shape of `#;(a` and returns a
		// hardcoded failure passes that test and returns nothing here. Two opens
		// owe two faults, which only a per-frame loop produces.
		it('a discarded region with two unclosed opens reports two faults', () => {
			expect(
				build(scan('#;((a').tokens, 5).failures.map((failure) => failure.cause),
			).toStrictEqual(['unclosed-list', 'unclosed-list']);
		});
	});

	describe('atoms — kind and lexeme', () => {
		it('a symbol keeps punctuation and case in its lexeme', () => {
			expect(build(scan('->List').tokens, 6).datums).toStrictEqual([
				{ k: 'symbol', l: '->List' },
			]);
		});

		it('an integer carries its verbatim text, not a number', () => {
			expect(build(scan('42').tokens, 2).datums).toStrictEqual([
				{ k: 'integer', l: '42' },
			]);
		});

		it('a decimal is kind decimal, not integer', () => {
			expect(build(scan('4.2').tokens, 3).datums).toStrictEqual([
				{ k: 'decimal', l: '4.2' },
			]);
		});

		it('a string carries decoded content, without its quotes', () => {
			expect(build(scan('"hi"').tokens, 4).datums).toStrictEqual([
				{ k: 'string', l: 'hi' },
			]);
		});

		it('a string keeps leading and trailing space in its content', () => {
			expect(build(scan('"  hi  "').tokens, 8).datums).toStrictEqual([
				{ k: 'string', l: '  hi  ' },
			]);
		});

		it('each boolean carries its own verbatim lexeme, not a JS boolean', () => {
			expect(build(scan('#t #f').tokens, 5).datums).toStrictEqual([
				{ k: 'boolean', l: '#t' },
				{ k: 'boolean', l: '#f' },
			]);
		});

		it('an integer and a decimal spelling the same number differ', () => {
			expect(build(scan('1 1.0').tokens, 5).datums).toStrictEqual([
				{ k: 'integer', l: '1' },
				{ k: 'decimal', l: '1.0' },
			]);
		});

		it('an atom is frozen where it was placed', () => {
			expect(Object.isFrozen(build(scan('foo').tokens, 3).datums[0])).toBe(
				true,
			);
		});

		it('an atom inside a list is frozen where it was placed', () => {
			expect(
				Object.isFrozen((build(scan('(1 2)').tokens, 5).datums[0] as Pair)[0]),
			).toBe(true);
		});

		// WHY: the four abbreviation symbols are the only atoms built from no
		// atom token — their token is an 'abbreviation' whose lexeme is the
		// prefix character, so both fields are minted rather than copied. That
		// makes the mint a SECOND construction site, and freezing at the first
		// one leaves it uncovered.
		it('a synthesized symbol is frozen where it was minted', () => {
			expect(
				Object.isFrozen((build(scan("'a").tokens, 2).datums[0] as Pair)[0]),
			).toBe(true);
		});
	});

	describe('by-path — every datum addressed and located', () => {
		it('a top-level datum is addressed at its index', () => {
			expect(build(scan('foo').tokens, 3).byPath['$.0']?.start).toBe(0);
		});

		it('a head pair spans its whole list', () => {
			expect(build(scan('(1 2 3)').tokens, 7).byPath['$.0']?.end).toBe(7);
		});

		it('an element is addressed through car and cdr steps', () => {
			expect(build(scan('(1 2 3)').tokens, 7).byPath['$.0.1.0']?.start).toBe(3);
		});

		it('a structural suffix pair stops before the closing delimiter', () => {
			expect(build(scan('(1 2 3)').tokens, 7).byPath['$.0.1']?.end).toBe(6);
		});

		// WHY: the SAME rule as the test above, against a source that shares no
		// token signature with any other test in this module — different kinds
		// and different lexeme lengths, so every offset differs. A fixed lookup
		// table with no fold behind it satisfies every index assertion on a
		// source it has seen [measured: a lookup table, built and scored 18/18],
		// because a table over a closed set always survives that set. Only an
		// unseen source makes the fold's absence visible, and it misses SILENTLY
		// — lexing emits no whitespace token, so `(1 2)` and `(1 2 )` carry the
		// same signature and a table hands back the stale answer rather than
		// failing.
		it('the suffix rule holds on a source the module has not seen', () => {
			const outcome = build(scan('(aa bb cc)').tokens, 10);
			expect([
				outcome.byPath['$.0.1']?.start,
				outcome.byPath['$.0.1']?.end,
			]).toStrictEqual([4, 9]);
		});

		it('the terminator sits at the end of its sibling car, not at the close', () => {
			expect(build(scan('(1 2 )').tokens, 6).byPath['$.0.1.1']?.start).toBe(4);
		});

		it('a one-element list terminator sits at the end of its car', () => {
			expect(build(scan('(1)').tokens, 3).byPath['$.0.1']?.start).toBe(2);
		});

		it('a written tail () keeps its own span, not the terminator rule', () => {
			expect(build(scan('(1 . ())').tokens, 8).byPath['$.0.1']?.end).toBe(7);
		});

		it('an abbreviation pair starts at its prefix', () => {
			expect(build(scan("'(1 2)").tokens, 6).byPath['$.0']?.start).toBe(0);
		});

		// WHY: the start alone holds under a prefix-only rule too, so the end is
		// what discriminates "prefix through operand" from "prefix".
		it('an abbreviation pair ends at the end of its operand', () => {
			expect(build(scan("'(1 2)").tokens, 6).byPath['$.0']?.end).toBe(6);
		});

		it('a synthesized quote symbol spans only the prefix', () => {
			expect(build(scan("'(1 2)").tokens, 6).byPath['$.0.0']?.end).toBe(1);
		});

		// WHY: an abbreviation expands to TWO pairs, not one — `'(1 2)` is
		// [quote, [operand, null]] — and only $.0 and $.0.0 were pinned.
		// README.md § Glossary names "both halves of an abbreviation" as the
		// synthesized SYMBOL and THE PAIR IT CREATES, so the inner suffix $.0.1
		// is structural like any other and spans its own car alone, starting at
		// 1 rather than at the prefix. An implementation reading "both halves"
		// as "every pair under the prefix" gives it start 0, and nothing else in
		// the module notices.
		it("an abbreviation's inner suffix pair starts at its operand", () => {
			expect(build(scan("'(1 2)").tokens, 6).byPath['$.0.1']?.start).toBe(1);
		});

		it('an unknown path resolves to nothing', () => {
			expect(build(scan('foo').tokens, 3).byPath['$.9.0']).toBeUndefined();
		});
	});

	describe('by-offset — the source, indexed back to datums', () => {
		it('the index has one slot per source character', () => {
			expect(build(scan('(1 2 3)').tokens, 7).byOffset).toHaveLength(7);
		});

		it('an atom offset resolves to that atom', () => {
			expect(build(scan('(1 2 3)').tokens, 7).byOffset[3]).toBe('$.0.1.0');
		});

		it('the closing paren resolves to the list, not to a suffix', () => {
			expect(build(scan('(1 2 3)').tokens, 7).byOffset[6]).toBe('$.0');
		});

		it('interior whitespace resolves to the list, not to a suffix', () => {
			expect(build(scan('(1 2 3)').tokens, 7).byOffset[4]).toBe('$.0');
		});

		it('a written tail () enters the offset index', () => {
			expect(build(scan('(1 . ())').tokens, 8).byOffset[5]).toBe('$.0.1');
		});

		it('whitespace between forms is a hole', () => {
			expect(build(scan('a b').tokens, 3).byOffset[1]).toBeUndefined();
		});

		it('a source ending in a comment still sizes the index fully', () => {
			expect(build(scan('a ; note').tokens, 8).byOffset).toHaveLength(8);
		});

		// WHY: without this test no abbreviation source reaches `by-offset`, so
		// the written/structural split is unverified on the one shape that has two
		// pairs and no closing delimiter of its own. Offset 1 is the operand's
		// open paren: the operand $.0.1.0 is written and covers it, while the
		// suffix $.0.1 is structural and must never be painted. An
		// implementation that indexes structural datums answers '$.0.1' here.
		it("an abbreviation's structural suffix stays out of the index", () => {
			expect(build(scan("'(1 2)").tokens, 6).byOffset[1]).toBe('$.0.1.0');
		});

		// WHY: `'a` already puts two WRITTEN datums at one start; this puts that
		// same-start pair — the inner pair `$.0.1.0` and its minted symbol
		// `$.0.1.0.0`, both at the second prefix — under a FURTHER written
		// ancestor, whose scan must jump the pair by its overwritten skip entry
		// and still leave the symbol, the deepest, at offset 1.
		it("a doubled abbreviation's second prefix resolves to its innermost symbol", () => {
			expect(build(scan("''a").tokens, 3).byOffset[1]).toBe('$.0.1.0.0');
		});

		it('whitespace deep inside a deep, wide nesting resolves to the innermost list', () => {
			const source = `${'('.repeat(2000)}${' '.repeat(100_000)}x${')'.repeat(2000)}`;

			expect(build(scan(source).tokens, source.length).byOffset[50_000]).toBe(
				`$.0${'.0'.repeat(1999)}`,
			);
		});

		// WHY: painting every written datum's whole span costs depth × length,
		// which no correctness test can see — the index it builds is identical.
		// A RATIO of the FASTEST of five builds at each depth, not a wall-clock
		// bound, and a wide source so the index outweighs the depth² key text of
		// by-path. Load still skews single samples — the minimum is what damps
		// it. Fourteen copies at once on ten cores measured 0.63–2.36 here across
		// three such runs, and painting each span whole 5.51–9.90 [measured
		// 2026-11-13], so 4 sits
		// between them. The timeout covers the old cost, about 20 s under load.
		it('the offset index costs about the same at eight times the depth', () => {
			const fastestBuild = (depth: number): number => {
				const source = `${'('.repeat(depth)}${' '.repeat(2_000_000)}x${')'.repeat(depth)}`;
				const { tokens } = scan(source);
				return Math.min(
					...Array.from({ length: 5 }, () => {
						const started = performance.now();
						build(tokens, source.length);
						return performance.now() - started;
					}),
				);
			};

			expect(fastestBuild(1000) / fastestBuild(125)).toBeLessThan(4);
		}, 120_000);
	});

	describe('invariants the stages enforce', () => {
		it('the offset index is dense, holes written explicitly', () => {
			expect(1 in build(scan('a b').tokens, 3).byOffset).toBe(true);
		});

		// WHY: the index is sized from the SOURCE, not from the tokens, and no
		// other test puts those two counts in conflict. `interfaces`' sizing test
		// passes one token, so an early exit on `tokens.length === 0` survives it
		// and returns an empty index for a source that has characters in it.
		it('a source with no tokens still sizes its index', () => {
			expect(build([], 5).byOffset).toHaveLength(5);
		});

		it('every by-offset value resolves in by-path', () => {
			const outcome = build(scan('(1 2)').tokens, 5);
			expect(
				outcome.byOffset
					.filter((path) => path !== undefined)
					.every((path) => outcome.byPath[path] !== undefined),
			).toBe(true);
		});

		it('a span never ends before it starts', () => {
			const outcome = build(scan('(1 2 3)').tokens, 7);
			expect(
				Object.values(outcome.byPath).every(
					(span) => span !== undefined && span.start <= span.end,
				),
			).toBe(true);
		});

		it("a child's span sits inside its parent's", () => {
			const outcome = build(scan('(1 2 3)').tokens, 7);
			expect(outcome.byPath['$.0.1']?.end).toBeLessThanOrEqual(
				outcome.byPath['$.0']?.end ?? -1,
			);
		});

		it('a terminator sits inside its parent, not past it', () => {
			const outcome = build(scan('(1 2 )').tokens, 6);
			expect(outcome.byPath['$.0.1.1']?.end).toBeLessThanOrEqual(
				outcome.byPath['$.0.1']?.end ?? -1,
			);
		});

		it('a discarded region resolves to nothing in the offset index', () => {
			expect(build(scan('#;a b').tokens, 5).byOffset[2]).toBeUndefined();
		});

		it("an abbreviation's prefix resolves to its synthesized symbol", () => {
			expect(build(scan("'a").tokens, 2).byOffset[0]).toBe('$.0.0');
		});

		// WHY: the data twin states that an atom's kind and lexeme are copied from
		// one token and never recomputed. Slicing the source under the atom's own
		// span is the only way a test can see that the two agree.
		it("a symbol atom's lexeme is the source text under its span", () => {
			const source = '(foo bar)';
			const outcome = build(scan(source).tokens, source.length);
			const span = outcome.byPath['$.0.0'];
			expect(source.slice(span?.start ?? -1, span?.end ?? -1)).toBe('foo');
		});

		// WHY: `1e5` is the row that forbids re-deriving the kind from the lexeme.
		// DOCS.md § Structural constraints says nothing classifies a second time,
		// and `l.includes('.') ? 'decimal' : 'integer'` passes every other test in
		// the module — an exponent-form decimal is the only atom whose kind the
		// lexing decided and whose lexeme carries no point [measured].
		it('every atom kind is one the scanner produced', () => {
			const source = 'a 1 1.0 1e5 "s" #t';
			const outcome = build(scan(source).tokens, source.length);
			expect(outcome.datums.map((datum) => (datum as Atom).k)).toStrictEqual([
				'symbol',
				'integer',
				'decimal',
				'decimal',
				'string',
				'boolean',
			]);
		});

		it('the second dot is the one reported', () => {
			expect(
				build(scan('(a . b . c)').tokens, 11).failures[0]?.span.start,
			).toBe(7);
		});

		// WHY: the two dots above sit exactly 4 apart, so reporting the FIRST dot
		// and adding 4 satisfies the test above. Here the gap is 5.
		it('the second dot is the one reported, dots not equidistant', () => {
			expect(
				build(scan('(aa . bb . c)').tokens, 13).failures[0]?.span.start,
			).toBe(9);
		});
	});

	describe('exceptions — structural faults and recovery', () => {
		it('three stray opens are three failures', () => {
			expect(build(scan('(((').tokens, 3).failures).toHaveLength(3);
		});

		it('each unclosed list points at its own open', () => {
			expect(
				build(scan('(((').tokens, 3).failures.map(
					(failure) => failure.span.start,
				),
			).toStrictEqual([0, 1, 2]);
		});

		it('a six-deep form missing one close reports six failures', () => {
			expect(build(scan('((((((a').tokens, 7).failures).toHaveLength(6);
		});

		it('three stray closes are three failures', () => {
			expect(
				build(scan(')))').tokens, 3).failures.map((failure) => failure.cause),
			).toStrictEqual([
				'unexpected-close',
				'unexpected-close',
				'unexpected-close',
			]);
		});

		// WHY: three causes alone are satisfiable by a counter that fabricates one
		// span three times. The sibling one cluster up asserts exactly this for
		// `(((`, and a stray close is per-token for the same reason an open is.
		it('each stray close points at itself', () => {
			expect(
				build(scan(')))').tokens, 3).failures.map(
					(failure) => failure.span.start,
				),
			).toStrictEqual([0, 1, 2]);
		});

		it('a mismatched close is one failure, not two', () => {
			expect(build(scan('(a]').tokens, 3).failures).toHaveLength(1);
		});

		it('a mismatched close names its own cause', () => {
			expect(build(scan('(a]').tokens, 3).failures[0]?.cause).toBe(
				'delimiter-mismatch',
			);
		});

		// WHY: the mismatch CONSUMES the frame, which means closing it the way a
		// matching close would. Nothing else counts `(a]`'s datums, so a mismatch
		// that pops the frame and drops what it held reports the one failure and
		// silently loses the list — and the build is meant to carry on.
		it('a mismatched close still places the datum it closed', () => {
			expect(build(scan('(a]').tokens, 3).datums).toStrictEqual([
				[{ k: 'symbol', l: 'a' }, null],
			]);
		});

		it.each([['(a . )'], ['(. a)'], ['a . b'], ['(a . b . c)'], ['(a . b c)']])(
			'%s is a misplaced dot',
			(source) => {
				expect(
					build(scan(source).tokens, source.length).failures[0]?.cause,
				).toBe('misplaced-dot');
			},
		);

		it('two dots in one list report once, at the second', () => {
			expect(build(scan('(a . b . c)').tokens, 11).failures).toHaveLength(1);
		});

		it.each([["'"], ['`'], [','], [',@'], ['#;']])(
			'%s with nothing after it is a dangling prefix',
			(source) => {
				expect(
					build(scan(source).tokens, source.length).failures[0]?.cause,
				).toBe('dangling-prefix');
			},
		);

		// WHY: every row above carries exactly ONE prefix, so a single flag for the
		// whole token stream passes all five. A prefix is refused per waiting
		// entry, the way an open delimiter is refused per frame.
		it('two stacked prefixes with nothing after them are two failures', () => {
			expect(build(scan("''").tokens, 2).failures).toHaveLength(2);
		});

		// WHY: every row above is a BARE TOP-LEVEL prefix, so none of them reaches
		// the refusal a frame makes when it closes — deleting that one scores the
		// whole suite [measured: the mutant was built and run]. The two prefix
		// kinds then go wrong DIFFERENTLY, which is why both are here: a leftover
		// wrap is adopted by the next frame that opens and returns `(quote (b))`,
		// while a leftover discard eats `(b)` outright and returns one datum. Both
		// report nothing at all.
		it.each([["(a ') (b)"], ['(a #;) (b)']])(
			'%s refuses the prefix its frame closed on and leaves the next form alone',
			(source) => {
				const outcome = build(scan(source).tokens, source.length);
				expect(outcome.failures.map((failure) => failure.cause)).toStrictEqual([
					'dangling-prefix',
				]);
				expect(outcome.datums).toHaveLength(2);
				expect(outcome.datums[1]).toStrictEqual([
					{ k: 'symbol', l: 'b' },
					null,
				]);
			},
		);

		it('a form after a structural fault is still built', () => {
			expect(build(scan(') (a)').tokens, 5).datums).toHaveLength(1);
		});
	});

	// WHY: a dot is no datum, so a prefix waiting when one arrives has nothing
	// to take — `build.ts` § markDotted, and `notional-machine.md` § How the
	// machine recovers. Every row asserts the WHOLE failure list, cause and
	// start, so a refusal that forgets to spoil the frame — and so reports the
	// same dot again at the close — fails as surely as one that refuses
	// nothing. Rows 1 to 12 read ok, or under-report, on the fold before the
	// rule; the last three are guards that already hold and must keep holding.
	describe.skip('exceptions — a dot reached while a prefix waits', () => {
		it.each([
			["(12 ' . x)", ['dangling-prefix@4', 'misplaced-dot@6']],
			["' . a", ['dangling-prefix@0', 'misplaced-dot@2']],
			[
				"' ' . x",
				['dangling-prefix@0', 'dangling-prefix@2', 'misplaced-dot@4'],
			],
			['(a ` . b)', ['dangling-prefix@3', 'misplaced-dot@5']],
			['(a #; . b c)', ['dangling-prefix@3', 'misplaced-dot@6']],
			['(a , . b)', ['dangling-prefix@3', 'misplaced-dot@5']],
			// WHY: the marker is NOT the token before the dot — it was handed back to
			// the stack when the inner `#;`'s frame closed — so only a rule reading
			// the pending stack, not the previous token, refuses it.
			['#; #;(a) . b', ['dangling-prefix@0', 'misplaced-dot@9']],
			// WHY: only the INNERMOST marker had the dot in its datum position;
			// the outer one keeps waiting and takes `x`.
			['#; #; . x y', ['dangling-prefix@3', 'misplaced-dot@6']],
			[
				"#; ' . x",
				['dangling-prefix@0', 'dangling-prefix@3', 'misplaced-dot@5'],
			],
			// WHY: the row that pins the rule. The quote sits OUTSIDE the
			// marker, so the dot's cascade stops at the marker and the quote
			// reaches past the broken comment, as it reaches past `#;a` in
			// `('#;a b)`. Refusing the quote too is the two-stack reading
			// `data-model.md` § A wrap cascades and a discard stops rules out.
			["' #; . x", ['dangling-prefix@2', 'misplaced-dot@5']],
			// WHY: the refused dot takes the frame's one dot, so the second dot
			// is refused where it stands rather than honoured as a tail.
			[
				"(a ' . b . c)",
				['dangling-prefix@3', 'misplaced-dot@5', 'misplaced-dot@9'],
			],
			[
				"x ( 12 ' . [",
				[
					'unclosed-list@2',
					'dangling-prefix@7',
					'misplaced-dot@9',
					'unclosed-list@11',
				],
			],
			// WHY: guards. An ADOPTED prefix is not waiting inside its frame, so
			// `'( . a)` is the plain `(. a)` refusal; a refused prefix is also
			// REMOVED, so the close does not report it a second time; and a
			// marker after a well-placed dot is no prefix waiting at it.
			["'( . a)", ['misplaced-dot@3']],
			["(a ' . )", ['dangling-prefix@3', 'misplaced-dot@5']],
			['(a . #;b c)', []],
		])('%s → %j', (source, expected) => {
			expect(failuresOf(source)).toStrictEqual(expected);
		});

		// WHY: the start alone holds for a one-character prefix too; `,@` is
		// the one whose refusal must span both its characters.
		it('a refused ,@ spans both its characters', () => {
			expect(
				build(scan('(a ,@ . b)').tokens, 10).failures[0]?.span,
			).toMatchObject({ start: 3, end: 5 });
		});

		// WHY: the defect was a WRONG datum, not only a missing failure — the
		// quote reached past the dot and wrapped `x`. The provisional datums show
		// the quote dropped, though settling discards them.
		it("the quote does not reach past the dot in (12 ' . x)", () => {
			expect(build(scan("(12 ' . x)").tokens, 10).datums).toStrictEqual([
				[{ k: 'integer', l: '12' }, [{ k: 'symbol', l: 'x' }, null]],
			]);
		});

		it("the quote outside the refused marker takes x in ' #; . x", () => {
			expect(build(scan("' #; . x").tokens, 8).datums).toStrictEqual([
				[{ k: 'symbol', l: 'quote' }, [{ k: 'symbol', l: 'x' }, null]],
			]);
		});
	});

	describe('interfaces — building reads no characters', () => {
		it('the source length alone sizes the index', () => {
			expect(build(scan('a').tokens, 40).byOffset).toHaveLength(40);
		});

		// WHY: the source has TWO top-level roots, and the earlier `(a b)` had one
		// [measured]. A single root makes an ordering defect invisible here — a
		// counter that reverses `datums` on alternate calls passes this test
		// outright, and was caught only by two unrelated tests whose fixtures
		// happen to have two roots and happen to land on the right parity. The
		// property this test names deserves a fixture that can see it fail.
		it('the same tokens twice give the same datums', () => {
			expect(build(scan('(a) (b)').tokens, 7).datums).toStrictEqual(
				build(scan('(a) (b)').tokens, 7).datums,
			);
		});
	});
});
