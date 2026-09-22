import { describe, expect, it } from 'vitest';

import read from '../read.js';
import type { Datum, Pair } from '../types.js';

describe('read', () => {
	describe('zero — an empty source', () => {
		it('an empty source succeeds', () => {
			expect(read('').ok).toBe(true);
		});

		it('an empty source yields no datums', () => {
			const result = read('');
			expect(result.ok ? result.datums : null).toStrictEqual([]);
		});

		it('an empty source yields empty projections', () => {
			const result = read('');
			expect(result.ok ? Object.keys(result.byPath) : null).toStrictEqual([]);
			expect(result.ok ? result.byOffset.length : null).toBe(0);
		});

		// WHY: the by-path index is built on a null prototype (human ruling
		// 2026-09-17). Under a plain `{}` a consumer holding an arbitrary path
		// string reads `byPath['toString']` as a `SourceSpan` and crashes a frame
		// later on `.start`. An emptiness check cannot see the difference — both
		// spellings have zero own keys — so the prototype is asserted directly.
		it('an empty source yields a path projection with no prototype', () => {
			const result = read('');
			expect(
				result.ok ? Object.getPrototypeOf(result.byPath) : 'not-read',
			).toBe(null);
			expect(
				result.ok ? result.byPath['toString'] : 'not-read',
			).toBeUndefined();
		});

		it('whitespace and comments alone succeed', () => {
			expect(read('  ; note\n#| more |#').ok).toBe(true);
		});
	});

	describe.skip('one — what an atom carries', () => {
		it('a symbol reads as a symbol atom', () => {
			const result = read('foo');
			expect(result.ok ? result.datums : null).toStrictEqual([
				{ k: 'symbol', l: 'foo' },
			]);
		});

		it('a string literal reads as a string atom, decoded', () => {
			const result = read('"foo"');
			expect(result.ok ? result.datums : null).toStrictEqual([
				{ k: 'string', l: 'foo' },
			]);
		});

		// WHY: the two lexemes are identical; only the kind separates a variable
		// reference from a literal, which is the difference between code and data.
		it('a symbol and a string literal differ only in kind', () => {
			const result = read('foo "foo"');
			expect(result.ok ? result.datums : null).toStrictEqual([
				{ k: 'symbol', l: 'foo' },
				{ k: 'string', l: 'foo' },
			]);
		});

		it('an integer reads as its text, not a number', () => {
			const result = read('42');
			expect(result.ok ? result.datums : null).toStrictEqual([
				{ k: 'integer', l: '42' },
			]);
		});

		it('a decimal reads as its text under the decimal kind', () => {
			const result = read('4.5');
			expect(result.ok ? result.datums : null).toStrictEqual([
				{ k: 'decimal', l: '4.5' },
			]);
		});

		it.each([['#t'], ['#f']])('%s reads as a boolean atom', (source) => {
			const result = read(source);
			expect(result.ok ? result.datums : null).toStrictEqual([
				{ k: 'boolean', l: source },
			]);
		});

		it('the empty list reads as null', () => {
			const result = read('()');
			expect(result.ok ? result.datums : null).toStrictEqual([null]);
		});

		// WHY: this is what the atom record was ruled in for. The retired shape
		// collapsed both to the JS number 1 and offered span-plus-source as the
		// only recovery; here the distinction reaches the caller intact.
		it('exactness survives reading', () => {
			const result = read('1 1.0');
			expect(result.ok ? result.datums : null).toStrictEqual([
				{ k: 'integer', l: '1' },
				{ k: 'decimal', l: '1.0' },
			]);
		});
	});

	describe.skip('many — whole sources', () => {
		it('drains every datum from one string, not just the first', () => {
			const result = read('a b c');
			expect(result.ok ? result.datums : null).toHaveLength(3);
		});

		it('a definition reads as nested pairs', () => {
			const result = read('(define x 1)');
			expect(result.ok ? result.datums : null).toStrictEqual([
				[
					{ k: 'symbol', l: 'define' },
					[{ k: 'symbol', l: 'x' }, [{ k: 'integer', l: '1' }, null]],
				],
			]);
		});

		it('a dotted spelling is the same datum as a flat one', () => {
			const dotted = read('(1 . (2 3))');
			const flat = read('(1 2 3)');
			expect(dotted.ok ? dotted.datums : null).toStrictEqual(
				flat.ok ? flat.datums : undefined,
			);
		});

		it('a quoted form is a two-element list with no flag on it', () => {
			const result = read("'(1 2)");
			expect(result.ok ? result.datums : null).toStrictEqual([
				[
					{ k: 'symbol', l: 'quote' },
					[[{ k: 'integer', l: '1' }, [{ k: 'integer', l: '2' }, null]], null],
				],
			]);
		});
	});

	describe.skip('the projections — locating what was read', () => {
		it('every top-level datum is addressed', () => {
			const result = read('a b');
			expect(result.ok ? result.byPath['$.1']?.start : null).toBe(2);
		});

		it('a nested element is addressed through car and cdr', () => {
			const result = read('(1 2 3)');
			expect(result.ok ? result.byPath['$.0.1.0']?.start : null).toBe(3);
		});

		it('the offset index is the source length', () => {
			const result = read('(1 2 3)');
			expect(result.ok ? result.byOffset.length : null).toBe(7);
		});

		it('a closing delimiter resolves to its list', () => {
			const result = read('(1 2 3)');
			expect(result.ok ? result.byOffset[6] : null).toBe('$.0');
		});

		it('a gap between forms resolves to nothing', () => {
			const result = read('a b');
			expect(result.ok ? result.byOffset[1] : 'not-read').toBeUndefined();
		});

		it('two structurally equal datums from different offsets compare equal', () => {
			const result = read('(1) (1)');
			expect(result.ok ? result.datums[0] : null).toStrictEqual(
				result.ok ? result.datums[1] : undefined,
			);
		});

		it('a pair carries no span of its own', () => {
			const result = read('(1 2)');
			expect(
				Object.keys(result.ok ? (result.datums[0] as object) : { span: 1 }),
			).not.toContain('span');
		});

		it('a nested pair carries no span of its own', () => {
			const result = read('(1 2)');
			expect(
				Object.keys(
					result.ok ? ((result.datums[0] as Pair)[1] as object) : { span: 1 },
				),
			).not.toContain('span');
		});

		it('a pair carries exactly two slots and nothing else', () => {
			const result = read('(1 2)');
			expect(
				Object.keys(result.ok ? (result.datums[0] as Pair) : []),
			).toStrictEqual(['0', '1']);
		});

		it('a pair is an array', () => {
			const result = read('(1 2)');
			expect(Array.isArray(result.ok ? result.datums[0] : null)).toBe(true);
		});

		it('the path $.0.1.0 indexes to the datum its segments name', () => {
			const result = read('(1 2 3)');
			expect(
				result.ok ? ((result.datums[0] as Pair)[1] as Pair)[0] : null,
			).toStrictEqual({ k: 'integer', l: '2' });
		});

		// WHY: a stale path used to answer with a character, because a symbol was
		// a bare JS string and a JS string takes a numeric index. An atom is a
		// record, so the same slip now misses.
		it('a path descending into an atom misses rather than answering', () => {
			const result = read('(foo)');
			expect(
				result.ok
					? (((result.datums[0] as Pair)[0] as unknown as Datum[])[0] ??
							'missed')
					: null,
			).toBe('missed');
		});
	});

	describe.skip('freezing — what a caller receives', () => {
		it('the result is frozen', () => {
			expect(Object.isFrozen(read('(1 2)'))).toBe(true);
		});

		it('the datum graph is frozen', () => {
			const result = read('(1 2)');
			expect(Object.isFrozen(result.ok ? result.datums[0] : null)).toBe(true);
		});

		it('a nested pair is frozen', () => {
			const result = read('(1 2)');
			expect(
				Object.isFrozen(result.ok ? (result.datums[0] as Pair)[1] : null),
			).toBe(true);
		});

		it('the path projection is frozen', () => {
			const result = read('(1 2)');
			expect(Object.isFrozen(result.ok ? result.byPath : null)).toBe(true);
		});

		it('an atom is frozen', () => {
			const result = read('foo');
			expect(Object.isFrozen(result.ok ? result.datums[0] : null)).toBe(true);
		});

		// WHY: a span is not a cell and a failure is not an atom, so neither is
		// reached by the construction-time freeze. These two are the whole reason
		// the entry iterates its published containers.
		it('a span inside the path projection is frozen', () => {
			const result = read('(1 2)');
			expect(Object.isFrozen(result.ok ? result.byPath['$.0'] : null)).toBe(
				true,
			);
		});

		it('a failure is frozen', () => {
			const result = read('(');
			expect(Object.isFrozen(result.ok ? null : result.failures[0])).toBe(true);
		});

		// WHY: Object.freeze is shallow. A span holds two position objects and a
		// failure holds a span, so freezing one level would hand a consumer a
		// mutable line number behind a frozen-looking result.
		it('a position inside a published span is frozen', () => {
			const result = read('(1 2)');
			expect(
				Object.isFrozen(result.ok ? result.byPath['$.0']?.startPosition : null),
			).toBe(true);
		});

		it("a failure's own span is frozen", () => {
			const result = read('(');
			expect(Object.isFrozen(result.ok ? null : result.failures[0].span)).toBe(
				true,
			);
		});
	});

	describe.skip('exceptions — the two stages meeting', () => {
		it('an unterminated string swallowing an open paren is one failure', () => {
			const result = read('"foo (bar');
			expect(result.ok ? null : result.failures).toHaveLength(1);
		});

		it('an unterminated string swallowing a close paren is two failures', () => {
			const result = read('(foo "bar)');
			expect(result.ok ? null : result.failures).toHaveLength(2);
		});

		it('failures arrive in source order', () => {
			const result = read(') #x1F');
			expect(
				result.ok ? null : result.failures.map((failure) => failure.span.start),
			).toStrictEqual([0, 2]);
		});

		it('a block comment produces no cascade', () => {
			expect(read('#| a (b "c |# (+ 1 2)').ok).toBe(true);
		});

		it('a malformed commented-out form still refuses', () => {
			expect(read('#;(a').ok).toBe(false);
		});
	});

	describe.skip('exceptions — reading is never partial', () => {
		it('one bad form among good ones refuses', () => {
			expect(read('(a) (b) (c').ok).toBe(false);
		});

		it('a refusal carries no datums', () => {
			const result = read('(a) (b) (c');
			expect(result.ok ? result.datums : undefined).toBeUndefined();
		});

		it('a refusal carries at least one failure', () => {
			const result = read('(');
			expect(result.ok ? 0 : result.failures.length).toBeGreaterThan(0);
		});

		it('a refusal carries no projections', () => {
			const result = read('(');
			expect(result.ok ? result.byPath : undefined).toBeUndefined();
		});
	});

	describe.skip('interfaces — the call itself', () => {
		it('a non-string source throws', () => {
			expect(() => read(42 as unknown as string)).toThrow();
		});
		it('a second argument is not part of the call', () => {
			expect(read.length).toBe(1);
		});

		it('bad Scheme does not throw', () => {
			expect(() => read('(((')).not.toThrow();
		});

		it('the same source twice gives the same answer', () => {
			expect(read('(a b)')).toStrictEqual(read('(a b)'));
		});

		it('a later call is unaffected by an earlier refusal', () => {
			read('(((');
			expect(read('a').ok).toBe(true);
		});
	});

	describe.skip('simple — realistic snippets', () => {
		it('a recursive definition reads cleanly', () => {
			expect(
				read('(define (fact n) (if (= n 0) 1 (* n (fact (- n 1)))))').ok,
			).toBe(true);
		});

		it('a quasiquoted template reads cleanly', () => {
			expect(read('`(1 ,a ,@b)').ok).toBe(true);
		});

		it('an association list reads as improper pairs', () => {
			const result = read('(("a" . 1))');
			expect(result.ok ? result.datums : null).toStrictEqual([
				[
					[
						{ k: 'string', l: 'a' },
						{ k: 'integer', l: '1' },
					],
					null,
				],
			]);
		});
	});
});
