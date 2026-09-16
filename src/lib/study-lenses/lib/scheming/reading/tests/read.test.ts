import { describe, expect, it } from 'vitest';

import read from '../read.js';
import type { Pair } from '../types.js';

describe('read', () => {
	describe.skip('zero — an empty source', () => {
		it('an empty source succeeds', () => {
			expect(read('').ok).toBe(true);
		});

		it('an empty source yields no datums', () => {
			const result = read('');
			expect(result.ok ? result.datums : null).toEqual([]);
		});

		it('whitespace and comments alone succeed', () => {
			expect(read('  ; note\n#| more |#').ok).toBe(true);
		});
	});

	describe.skip('one — the default enliveners', () => {
		it('a symbol reads as a bare string', () => {
			const result = read('foo');
			expect(result.ok ? result.datums : null).toEqual(['foo']);
		});

		it('a string literal reads as a one-key box', () => {
			const result = read('"foo"');
			expect(result.ok ? result.datums : null).toEqual([{ string: 'foo' }]);
		});

		it('a symbol and a string literal are distinguishable', () => {
			const result = read('foo "foo"');
			expect(result.ok ? result.datums : null).toEqual([
				'foo',
				{ string: 'foo' },
			]);
		});

		it('an integer reads as a number', () => {
			const result = read('42');
			expect(result.ok ? result.datums : null).toEqual([42]);
		});

		it('a decimal reads as a number', () => {
			const result = read('4.5');
			expect(result.ok ? result.datums : null).toEqual([4.5]);
		});

		it.each([
			['#t', true],
			['#f', false],
		])('%s reads as %s', (source, expected) => {
			const result = read(source);
			expect(result.ok ? result.datums : null).toEqual([expected]);
		});

		it('the empty list reads as null', () => {
			const result = read('()');
			expect(result.ok ? result.datums : null).toEqual([null]);
		});

		it('exactness does not survive the default numeric model', () => {
			const result = read('1 1.0');
			expect(result.ok ? result.datums : null).toEqual([1, 1]);
		});
	});

	describe.skip('many — whole sources', () => {
		it('drains every datum from one string, not just the first', () => {
			const result = read('a b c');
			expect(result.ok ? result.datums : null).toHaveLength(3);
		});

		it('a definition reads as nested pairs', () => {
			const result = read('(define x 1)');
			expect(result.ok ? result.datums : null).toEqual([
				['define', ['x', [1, null]]],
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
			expect(result.ok ? result.datums : null).toEqual([
				['quote', [[1, [2, null]], null]],
			]);
		});
	});

	describe.skip('config — resolving a caller-supplied enlivener set', () => {
		it('no options uses the module defaults', () => {
			const result = read('foo');
			expect(result.ok ? result.datums : null).toEqual(['foo']);
		});

		it('an empty options object uses the module defaults', () => {
			const result = read('foo', {});
			expect(result.ok ? result.datums : null).toEqual(['foo']);
		});

		it('an empty enliveners object uses the module defaults', () => {
			const result = read('foo', { enliveners: {} });
			expect(result.ok ? result.datums : null).toEqual(['foo']);
		});

		it('one supplied factory overrides only its own kind', () => {
			const result = read('foo 1', {
				enliveners: { symbol: (lexeme) => `S:${lexeme}` },
			});
			expect(result.ok ? result.datums : null).toEqual(['S:foo', 1]);
		});

		it('an injected numeric model replaces the default', () => {
			const result = read('1 1.0', {
				enliveners: {
					integer: (lexeme) => `exact:${lexeme}`,
					decimal: (lexeme) => `inexact:${lexeme}`,
				},
			});
			expect(result.ok ? result.datums : null).toEqual([
				'exact:1',
				'inexact:1.0',
			]);
		});

		it('a throwing factory refuses rather than throwing out of read', () => {
			const result = read('foo', {
				enliveners: {
					symbol: () => {
						throw new Error('nope');
					},
				},
			});
			expect(result.ok).toBe(false);
		});

		it('a throwing factory names its own cause', () => {
			const result = read('foo', {
				enliveners: {
					symbol: () => {
						throw new Error('nope');
					},
				},
			});
			expect(result.ok ? null : result.failures[0].cause).toBe(
				'enlivening-failed',
			);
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
			expect(Object.keys(result.ok ? (result.datums[0] as Pair) : [])).toEqual([
				'0',
				'1',
			]);
		});

		it('a pair is an array', () => {
			const result = read('(1 2)');
			expect(Array.isArray(result.ok ? result.datums[0] : null)).toBe(true);
		});

		it('the path $.0.1.0 indexes to the datum its segments name', () => {
			const result = read('(1 2 3)');
			expect(
				result.ok ? ((result.datums[0] as Pair)[1] as Pair)[0] : null,
			).toBe(2);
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

		it('a factory-produced object is left unfrozen', () => {
			const result = read('foo', {
				enliveners: { symbol: (lexeme) => ({ string: lexeme }) },
			});
			expect(Object.isFrozen(result.ok ? result.datums[0] : {})).toBe(false);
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
			).toEqual([0, 2]);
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

		it('a non-function enlivener throws', () => {
			expect(() =>
				read('a', {
					enliveners: { symbol: 'nope' as unknown as () => string },
				}),
			).toThrow();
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
			expect(result.ok ? result.datums : null).toEqual([
				[[{ string: 'a' }, 1], null],
			]);
		});
	});
});
