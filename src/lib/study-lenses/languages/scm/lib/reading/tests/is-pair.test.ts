import { describe, expect, it } from 'vitest';

import isPair from '../is-pair.js';
import type { Datum } from '../types.js';

describe('isPair', () => {
	describe.skip('zero — the degenerate datums', () => {
		it('the empty list is not a pair', () => {
			expect(isPair(null)).toBe(false);
		});

		it('an atom is not a pair', () => {
			expect(isPair({ k: 'symbol', l: 'foo' })).toBe(false);
		});
	});

	describe.skip('one — a pair', () => {
		it('a two-element cell is a pair', () => {
			expect(isPair([{ k: 'integer', l: '1' }, null])).toBe(true);
		});

		it('a nested cell is a pair', () => {
			const inner: Datum = [{ k: 'integer', l: '2' }, null];
			expect(isPair([{ k: 'integer', l: '1' }, inner])).toBe(true);
		});
	});

	describe.skip('interfaces — the narrowing it exists for', () => {
		// WHY: `Array.isArray` alone leaves car and cdr typed `any` against this
		// union, so a consumer's walk loses its types at the first step. A
		// `datum is Pair` predicate is the whole reason this file exists; the
		// assertion below cannot see the types, but the file would not compile
		// without them.
		it('a pair narrows so its car is reachable', () => {
			const datum: Datum = [{ k: 'symbol', l: 'a' }, null];
			expect(isPair(datum) ? datum[0] : null).toStrictEqual({
				k: 'symbol',
				l: 'a',
			});
		});
	});
});
