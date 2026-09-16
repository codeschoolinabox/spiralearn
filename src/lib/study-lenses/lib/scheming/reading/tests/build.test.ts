import { describe, expect, it } from 'vitest';

import build from '../build.js';
import scan from '../scan.js';
import type { Pair } from '../types.js';

describe('build', () => {
	describe.skip('zero — nothing to assemble', () => {
		it('no tokens → no datums', () => {
			expect(
				build([], 0, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).datums,
			).toEqual([]);
		});

		it('no tokens → no failures', () => {
			expect(
				build([], 0, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).failures,
			).toEqual([]);
		});

		it('no tokens → an empty offset index', () => {
			expect(
				build([], 0, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).byOffset,
			).toEqual([]);
		});
	});

	describe.skip('one — a single datum', () => {
		it('a lone symbol → one datum', () => {
			expect(
				build(scan('foo').tokens, 3, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).datums,
			).toEqual(['foo']);
		});

		it('an empty list reads as null', () => {
			expect(
				build(scan('()').tokens, 2, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).datums,
			).toEqual([null]);
		});

		it('a one-element list is a pair ending in null', () => {
			expect(
				build(scan('(1)').tokens, 3, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).datums,
			).toEqual([{ car: 1, cdr: null }]);
		});
	});

	describe.skip('many — cons structure', () => {
		it('a three-element list is three nested pairs', () => {
			expect(
				build(scan('(1 2 3)').tokens, 7, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).datums,
			).toEqual([{ car: 1, cdr: { car: 2, cdr: { car: 3, cdr: null } } }]);
		});

		it('a nested list nests in the car', () => {
			expect(
				build(scan('((1))').tokens, 5, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).datums,
			).toEqual([{ car: { car: 1, cdr: null }, cdr: null }]);
		});

		it('two top-level forms are two datums', () => {
			expect(
				build(scan('(1) (2)').tokens, 7, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).datums,
			).toHaveLength(2);
		});

		it('brackets read as the same datum as parens', () => {
			expect(
				build(scan('[1 2]').tokens, 5, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).datums,
			).toEqual([{ car: 1, cdr: { car: 2, cdr: null } }]);
		});
	});

	describe.skip('dotted pairs — improper lists', () => {
		it('a bare pair has its cdr in place of a list', () => {
			expect(
				build(scan('(1 . 2)').tokens, 7, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).datums,
			).toEqual([{ car: 1, cdr: 2 }]);
		});

		it('a longer improper list ends in its tail', () => {
			expect(
				build(scan('(1 2 . 3)').tokens, 9, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).datums,
			).toEqual([{ car: 1, cdr: { car: 2, cdr: 3 } }]);
		});

		it('a dotted list tail is the same datum as writing it flat', () => {
			expect(
				build(scan('(1 . (2 3))').tokens, 11, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).datums,
			).toEqual([{ car: 1, cdr: { car: 2, cdr: { car: 3, cdr: null } } }]);
		});

		it('a dotted empty tail is a proper list', () => {
			expect(
				build(scan('(1 . ())').tokens, 8, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).datums,
			).toEqual([{ car: 1, cdr: null }]);
		});
	});

	describe.skip('abbreviations — expanded to two-element lists', () => {
		it.each([
			["'a", 'quote'],
			['`a', 'quasiquote'],
			[',a', 'unquote'],
			[',@a', 'unquote-splicing'],
		])('%s expands to a list headed by %s', (source, head) => {
			expect(
				(
					build(scan(source).tokens, source.length, {
						enliveners: {
							symbol: (lexeme) => lexeme,
							integer: Number,
							decimal: Number,
							string: (lexeme) => ({ string: lexeme }),
							boolean: (lexeme) => lexeme === '#t',
						},
					}).datums[0] as Pair
				).car,
			).toBe(head);
		});

		it('a quoted list is a two-element list, not a flag', () => {
			expect(
				build(scan("'(1 2)").tokens, 6, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).datums,
			).toEqual([
				{
					car: 'quote',
					cdr: { car: { car: 1, cdr: { car: 2, cdr: null } }, cdr: null },
				},
			]);
		});

		it('a doubled abbreviation nests', () => {
			expect(
				build(scan("''a").tokens, 3, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).datums,
			).toEqual([
				{
					car: 'quote',
					cdr: {
						car: { car: 'quote', cdr: { car: 'a', cdr: null } },
						cdr: null,
					},
				},
			]);
		});
	});

	describe.skip('datum comments — discarding a built datum', () => {
		it('a commented datum leaves nothing', () => {
			expect(
				build(scan('#;a b').tokens, 5, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).datums,
			).toEqual(['b']);
		});

		it('a commented list discards the whole list', () => {
			expect(
				build(scan('#;(a b) c').tokens, 9, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).datums,
			).toEqual(['c']);
		});

		it('chained markers discard two datums', () => {
			expect(
				build(scan('#;#;a b').tokens, 7, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).datums,
			).toEqual([]);
		});

		it('a marker before an abbreviation discards the whole form', () => {
			expect(
				build(scan("#;'(1 2) c").tokens, 10, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).datums,
			).toEqual(['c']);
		});

		it('a malformed commented form still reports its fault', () => {
			expect(
				build(scan('#;(a').tokens, 4, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).failures[0]?.cause,
			).toBe('unclosed-list');
		});
	});

	describe.skip('enliveners — which factory receives which lexeme', () => {
		it('a symbol goes to the symbol factory', () => {
			expect(
				build(scan('foo').tokens, 3, {
					enliveners: {
						symbol: (lexeme) => `S:${lexeme}`,
						integer: () => 'I',
						decimal: () => 'D',
						string: () => 'T',
						boolean: () => 'B',
					},
				}).datums,
			).toEqual(['S:foo']);
		});

		it('an integer goes to the integer factory', () => {
			expect(
				build(scan('42').tokens, 2, {
					enliveners: {
						symbol: () => 'S',
						integer: (lexeme) => `I:${lexeme}`,
						decimal: () => 'D',
						string: () => 'T',
						boolean: () => 'B',
					},
				}).datums,
			).toEqual(['I:42']);
		});

		it('a decimal goes to the decimal factory, not the integer one', () => {
			expect(
				build(scan('4.2').tokens, 3, {
					enliveners: {
						symbol: () => 'S',
						integer: () => 'I',
						decimal: (lexeme) => `D:${lexeme}`,
						string: () => 'T',
						boolean: () => 'B',
					},
				}).datums,
			).toEqual(['D:4.2']);
		});

		it('a string factory receives decoded content, without quotes', () => {
			expect(
				build(scan('"hi"').tokens, 4, {
					enliveners: {
						symbol: () => 'S',
						integer: () => 'I',
						decimal: () => 'D',
						string: (lexeme) => `T:${lexeme}`,
						boolean: () => 'B',
					},
				}).datums,
			).toEqual(['T:hi']);
		});

		it('a boolean factory receives the verbatim lexeme', () => {
			expect(
				build(scan('#t').tokens, 2, {
					enliveners: {
						symbol: () => 'S',
						integer: () => 'I',
						decimal: () => 'D',
						string: () => 'T',
						boolean: (lexeme) => `B:${lexeme}`,
					},
				}).datums,
			).toEqual(['B:#t']);
		});

		it('a synthesized quote symbol goes through the symbol factory', () => {
			expect(
				(
					build(scan("'a").tokens, 2, {
						enliveners: {
							symbol: (lexeme) => `S:${lexeme}`,
							integer: () => 'I',
							decimal: () => 'D',
							string: () => 'T',
							boolean: () => 'B',
						},
					}).datums[0] as Pair
				).car,
			).toBe('S:quote');
		});

		it('a factory is never called for a discarded datum', () => {
			expect(
				build(scan('#;a').tokens, 3, {
					enliveners: {
						symbol: () => {
							throw new Error('should not run');
						},
						integer: () => 'I',
						decimal: () => 'D',
						string: () => 'T',
						boolean: () => 'B',
					},
				}).failures,
			).toEqual([]);
		});

		it('a throwing factory becomes a failure, not an exception', () => {
			expect(
				build(scan('foo').tokens, 3, {
					enliveners: {
						symbol: () => {
							throw new Error('nope');
						},
						integer: () => 'I',
						decimal: () => 'D',
						string: () => 'T',
						boolean: () => 'B',
					},
				}).failures[0]?.cause,
			).toBe('enlivening-failed');
		});

		it('a throwing enlivener reports at that lexeme span', () => {
			expect(
				build(scan('1 foo').tokens, 5, {
					enliveners: {
						symbol: () => {
							throw new Error('nope');
						},
						integer: Number,
						decimal: Number,
						string: () => 'T',
						boolean: () => 'B',
					},
				}).failures[0]?.span.start,
			).toBe(2);
		});
	});

	describe.skip('by-path — every datum addressed and located', () => {
		it('a top-level datum is addressed at its index', () => {
			expect(
				build(scan('foo').tokens, 3, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).byPath['$.0']?.start,
			).toBe(0);
		});

		it('a head pair spans its whole list', () => {
			expect(
				build(scan('(1 2 3)').tokens, 7, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).byPath['$.0']?.end,
			).toBe(7);
		});

		it('an element is addressed through car and cdr steps', () => {
			expect(
				build(scan('(1 2 3)').tokens, 7, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).byPath['$.0.cdr.car']?.start,
			).toBe(3);
		});

		it('a structural suffix pair stops before the closing delimiter', () => {
			expect(
				build(scan('(1 2 3)').tokens, 7, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).byPath['$.0.cdr']?.end,
			).toBe(6);
		});

		it('the terminator sits at the end of its sibling car, not at the close', () => {
			expect(
				build(scan('(1 2 )').tokens, 6, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).byPath['$.0.cdr.cdr']?.start,
			).toBe(4);
		});

		it('a one-element list terminator sits at the end of its car', () => {
			expect(
				build(scan('(1)').tokens, 3, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).byPath['$.0.cdr']?.start,
			).toBe(2);
		});

		it('a written tail () keeps its own span, not the terminator rule', () => {
			expect(
				build(scan('(1 . ())').tokens, 8, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).byPath['$.0.cdr']?.end,
			).toBe(7);
		});

		it('an abbreviation pair spans prefix through operand', () => {
			expect(
				build(scan("'(1 2)").tokens, 6, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).byPath['$.0']?.start,
			).toBe(0);
		});

		it('a synthesized quote symbol spans only the prefix', () => {
			expect(
				build(scan("'(1 2)").tokens, 6, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).byPath['$.0.car']?.end,
			).toBe(1);
		});

		it('an unknown path resolves to nothing', () => {
			expect(
				build(scan('foo').tokens, 3, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).byPath['$.9.car'],
			).toBeUndefined();
		});
	});

	describe.skip('by-offset — the source, indexed back to datums', () => {
		it('the index has one slot per source character', () => {
			expect(
				build(scan('(1 2 3)').tokens, 7, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).byOffset,
			).toHaveLength(7);
		});

		it('an atom offset resolves to that atom', () => {
			expect(
				build(scan('(1 2 3)').tokens, 7, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).byOffset[3],
			).toBe('$.0.cdr.car');
		});

		it('the closing paren resolves to the list, not to a suffix', () => {
			expect(
				build(scan('(1 2 3)').tokens, 7, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).byOffset[6],
			).toBe('$.0');
		});

		it('interior whitespace resolves to the list, not to a suffix', () => {
			expect(
				build(scan('(1 2 3)').tokens, 7, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).byOffset[4],
			).toBe('$.0');
		});

		it('a written tail () enters the offset index', () => {
			expect(
				build(scan('(1 . ())').tokens, 8, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).byOffset[5],
			).toBe('$.0.cdr');
		});

		it('whitespace between forms is a hole', () => {
			expect(
				build(scan('a b').tokens, 3, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).byOffset[1],
			).toBeUndefined();
		});

		it('a source ending in a comment still sizes the index fully', () => {
			expect(
				build(scan('a ; note').tokens, 8, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).byOffset,
			).toHaveLength(8);
		});
	});

	describe.skip('invariants the stages enforce', () => {
		it('the offset index is dense, holes written explicitly', () => {
			expect(
				1 in
					build(scan('a b').tokens, 3, {
						enliveners: {
							symbol: (lexeme) => lexeme,
							integer: Number,
							decimal: Number,
							string: (lexeme) => ({ string: lexeme }),
							boolean: (lexeme) => lexeme === '#t',
						},
					}).byOffset,
			).toBe(true);
		});

		it('every by-offset value resolves in by-path', () => {
			const outcome = build(scan('(1 2)').tokens, 5, {
				enliveners: {
					symbol: (lexeme) => lexeme,
					integer: Number,
					decimal: Number,
					string: (lexeme) => ({ string: lexeme }),
					boolean: (lexeme) => lexeme === '#t',
				},
			});
			expect(
				outcome.byOffset
					.filter((path) => path !== undefined)
					.every((path) => outcome.byPath[path] !== undefined),
			).toBe(true);
		});

		it('a span never ends before it starts', () => {
			const outcome = build(scan('(1 2 3)').tokens, 7, {
				enliveners: {
					symbol: (lexeme) => lexeme,
					integer: Number,
					decimal: Number,
					string: (lexeme) => ({ string: lexeme }),
					boolean: (lexeme) => lexeme === '#t',
				},
			});
			expect(
				Object.values(outcome.byPath).every(
					(span) => span !== undefined && span.start <= span.end,
				),
			).toBe(true);
		});

		it("a child's span sits inside its parent's", () => {
			const outcome = build(scan('(1 2 3)').tokens, 7, {
				enliveners: {
					symbol: (lexeme) => lexeme,
					integer: Number,
					decimal: Number,
					string: (lexeme) => ({ string: lexeme }),
					boolean: (lexeme) => lexeme === '#t',
				},
			});
			expect(outcome.byPath['$.0.cdr']?.end).toBeLessThanOrEqual(
				outcome.byPath['$.0']?.end ?? -1,
			);
		});

		it('a terminator sits inside its parent, not past it', () => {
			const outcome = build(scan('(1 2 )').tokens, 6, {
				enliveners: {
					symbol: (lexeme) => lexeme,
					integer: Number,
					decimal: Number,
					string: (lexeme) => ({ string: lexeme }),
					boolean: (lexeme) => lexeme === '#t',
				},
			});
			expect(outcome.byPath['$.0.cdr.cdr']?.end).toBeLessThanOrEqual(
				outcome.byPath['$.0.cdr']?.end ?? -1,
			);
		});

		it('a discarded region resolves to nothing in the offset index', () => {
			expect(
				build(scan('#;a b').tokens, 5, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).byOffset[2],
			).toBeUndefined();
		});

		it("an abbreviation's prefix resolves to its synthesized symbol", () => {
			expect(
				build(scan("'a").tokens, 2, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).byOffset[0],
			).toBe('$.0.car');
		});

		it('the second dot is the one reported', () => {
			expect(
				build(scan('(a . b . c)').tokens, 11, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).failures[0]?.span.start,
			).toBe(7);
		});
	});

	describe.skip('exceptions — structural faults and recovery', () => {
		it('three stray opens are three failures', () => {
			expect(
				build(scan('(((').tokens, 3, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).failures,
			).toHaveLength(3);
		});

		it('each unclosed list points at its own open', () => {
			expect(
				build(scan('(((').tokens, 3, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).failures.map((failure) => failure.span.start),
			).toEqual([0, 1, 2]);
		});

		it('a six-deep form missing one close reports six failures', () => {
			expect(
				build(scan('((((((a').tokens, 7, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).failures,
			).toHaveLength(6);
		});

		it('three stray closes are three failures', () => {
			expect(
				build(scan(')))').tokens, 3, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).failures.map((failure) => failure.cause),
			).toEqual(['unexpected-close', 'unexpected-close', 'unexpected-close']);
		});

		it('a mismatched close is one failure, not two', () => {
			expect(
				build(scan('(a]').tokens, 3, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).failures,
			).toHaveLength(1);
		});

		it('a mismatched close names its own cause', () => {
			expect(
				build(scan('(a]').tokens, 3, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).failures[0]?.cause,
			).toBe('delimiter-mismatch');
		});

		it.each([['(a . )'], ['(. a)'], ['a . b'], ['(a . b . c)']])(
			'%s is a misplaced dot',
			(source) => {
				expect(
					build(scan(source).tokens, source.length, {
						enliveners: {
							symbol: (lexeme) => lexeme,
							integer: Number,
							decimal: Number,
							string: (lexeme) => ({ string: lexeme }),
							boolean: (lexeme) => lexeme === '#t',
						},
					}).failures[0]?.cause,
				).toBe('misplaced-dot');
			},
		);

		it('two dots in one list report once, at the second', () => {
			expect(
				build(scan('(a . b . c)').tokens, 11, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).failures,
			).toHaveLength(1);
		});

		it.each([["'"], ['`'], [','], [',@'], ['#;']])(
			'%s with nothing after it is a dangling prefix',
			(source) => {
				expect(
					build(scan(source).tokens, source.length, {
						enliveners: {
							symbol: (lexeme) => lexeme,
							integer: Number,
							decimal: Number,
							string: (lexeme) => ({ string: lexeme }),
							boolean: (lexeme) => lexeme === '#t',
						},
					}).failures[0]?.cause,
				).toBe('dangling-prefix');
			},
		);

		it('a form after a structural fault is still built', () => {
			expect(
				build(scan(') (a)').tokens, 5, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).datums,
			).toHaveLength(1);
		});
	});

	describe.skip('interfaces — building reads no characters', () => {
		it('the source length alone sizes the index', () => {
			expect(
				build(scan('a').tokens, 40, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).byOffset,
			).toHaveLength(40);
		});

		it('the same tokens twice give the same datums', () => {
			expect(
				build(scan('(a b)').tokens, 5, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).datums,
			).toEqual(
				build(scan('(a b)').tokens, 5, {
					enliveners: {
						symbol: (lexeme) => lexeme,
						integer: Number,
						decimal: Number,
						string: (lexeme) => ({ string: lexeme }),
						boolean: (lexeme) => lexeme === '#t',
					},
				}).datums,
			);
		});
	});
});
