import { describe, expect, it } from 'vitest';

import isAtom from '../is-atom.js';
import type { AtomKind, Datum } from '../types.js';

describe('isAtom', () => {
	describe.skip('zero — the degenerate datums', () => {
		it('the empty list is not an atom', () => {
			expect(isAtom(null)).toBe(false);
		});

		it('a pair is not an atom', () => {
			expect(isAtom([{ k: 'symbol', l: 'a' }, null])).toBe(false);
		});
	});

	describe.skip('one — each kind of atom', () => {
		it.each([
			['symbol', 'foo'],
			['integer', '42'],
			['decimal', '4.5'],
			['string', 'hi'],
			['boolean', '#t'],
		])('a %s atom is an atom', (kind, lexeme) => {
			expect(isAtom({ k: kind as AtomKind, l: lexeme })).toBe(true);
		});
	});

	describe.skip('interfaces — the positive test', () => {
		// WHY: this is the contract the file exists for. Written as an `else`
		// after null and pair, a consumer's dispatch would absorb any future
		// third datum shape into the atom branch and read it as { k, l }. A
		// positive test refuses it instead, at every call site.
		it('a shape that is neither pair nor atom is refused', () => {
			const future = { k: 'vector', v: [] } as unknown as Datum;
			expect(isAtom(future)).toBe(false);
		});

		it('an atom narrows so its lexeme is reachable', () => {
			const datum: Datum = { k: 'integer', l: '7' };
			expect(isAtom(datum) ? datum.l : null).toBe('7');
		});
	});
});
