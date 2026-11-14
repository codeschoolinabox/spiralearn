import { describe, expect, it } from 'vitest';

import skimCons from '../skimming/skim-cons.js';
import skim from '../skimming/skim.js';

import consAsSexp from './cons-as-sexp.js';
import consSpansAsSpans from './cons-spans-as-spans.js';
import samples from './samples.js';
import translatePath from './translate-path.js';

function sidesOf(source: string) {
	const elements = skim(source);
	const cons = skimCons(source);
	return {
		elements: { tree: elements.tree, spans: elements.spans },
		cons: {
			tree: consAsSexp(cons.tree),
			spans: consSpansAsSpans(cons.spans),
		},
	};
}

describe('translatePath', () => {
	describe('one', () => {
		it('a form crosses to the cell that spans the same characters', () => {
			const { elements, cons } = sidesOf('(1 2 3)');
			const there = translatePath('$.0', elements, cons);
			expect(there).not.toBeNull();
			if (there !== null) {
				expect(cons.spans[there]).toEqual(elements.spans['$.0']);
			}
		});
	});

	describe('many — the round trip, on every fixture', () => {
		it('every path that crosses lands on a node with the same span', () => {
			const wrongSpan: string[] = [];
			for (const { label, source } of samples) {
				const { elements, cons } = sidesOf(source);
				for (const path of Object.keys(elements.spans)) {
					const there = translatePath(path, elements, cons);
					if (there === null) continue;
					const here = elements.spans[path];
					const target = cons.spans[there];
					if (target?.start !== here?.start || target?.end !== here?.end) {
						wrongSpan.push(`${label}: ${path} → ${there}`);
					}
				}
			}
			expect(wrongSpan).toEqual([]);
		});

		it('a path that crosses, crosses BACK to where it started', () => {
			for (const { label, source } of samples) {
				const { elements, cons } = sidesOf(source);
				for (const path of Object.keys(elements.spans)) {
					const there = translatePath(path, elements, cons);
					if (there === null) continue;
					const back = translatePath(there, cons, elements);
					expect(`${label}: ${path} → ${back}`).toBe(
						`${label}: ${path} → ${path}`,
					);
				}
			}
		});

		it('NOTHING is ever mistranslated — a wrong answer is worse than none', () => {
			const wrong: string[] = [];
			for (const { label, source } of samples) {
				const { elements, cons } = sidesOf(source);
				for (const path of Object.keys(elements.spans)) {
					const there = translatePath(path, elements, cons);
					if (there === null) continue;
					const back = translatePath(there, cons, elements);
					if (back !== path)
						wrong.push(`${label}: ${path} → ${there} → ${back}`);
				}
			}
			expect(wrong).toEqual([]);
		});
	});

	describe('boundary — a quoted atom: the leaf, not the pair sharing its span', () => {
		it('the atom crosses to its car, and back', () => {
			const { elements, cons } = sidesOf("'x");
			const there = translatePath('$.0.1', elements, cons);
			expect(there).not.toBeNull();
			if (there !== null) {
				expect(translatePath(there, cons, elements)).toBe('$.0.1');
			}
		});
	});

	describe('exception — it DECLINES rather than guesses', () => {
		it('the dot has no counterpart, and comes back as nothing', () => {
			const { elements, cons } = sidesOf('(1 2 . 3)');
			expect(translatePath('$.0.2', elements, cons)).toBeNull();
		});

		it('a structural cell — a sublist nobody wrote — is left unlinked', () => {
			const { elements, cons } = sidesOf('(1 2 3)');
			const unlinked = Object.keys(cons.spans).filter(
				(path) => translatePath(path, cons, elements) === null,
			);
			expect(unlinked.length).toBeGreaterThan(0);
		});

		it('a path that names nothing is declined, not invented', () => {
			const { elements, cons } = sidesOf('(a)');
			expect(translatePath('$.9.9', elements, cons)).toBeNull();
		});

		it('a malformed source still crosses what it can', () => {
			const { elements, cons } = sidesOf('(a b');
			expect(() => translatePath('$.0', elements, cons)).not.toThrow();
		});
	});

	// The two answers that changed when it became crossPath's projection.
	describe.skip('the projection of crossPath', () => {
		it('a structural pair sharing a span with the written list it ends in comes back as nothing', () => {
			const { elements, cons } = sidesOf('(a (b c))');
			expect(translatePath('$.0.1', cons, elements)).toBeNull();
		});

		it('the empty list crosses to the () leaf, not the pair holding it', () => {
			const { elements, cons } = sidesOf('(a ())');
			expect(translatePath('$.0.1', elements, cons)).toBe('$.0.1.0');
		});

		it('an empty list the old rule declined now crosses: () alone', () => {
			const { elements, cons } = sidesOf('()');
			expect(translatePath('$.0', elements, cons)).toBe('$.0');
		});
	});
});
