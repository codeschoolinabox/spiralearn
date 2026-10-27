import { describe, expect, it } from 'vitest';

import displayLeaf from './display-leaf.js';

describe('displayLeaf', () => {
	describe('zero — expansion off is the identity', () => {
		it('leaves a sugar head alone when not expanding', () => {
			expect(displayLeaf("'", false)).toBe("'");
		});

		it('leaves an ordinary symbol alone either way', () => {
			expect(displayLeaf('square', false)).toBe('square');
			expect(displayLeaf('square', true)).toBe('square');
		});

		it('an empty leaf survives expansion', () => {
			expect(displayLeaf('', true)).toBe('');
		});
	});

	describe('one', () => {
		it('expands a quote head to its name', () => {
			expect(displayLeaf("'", true)).toBe('quote');
		});
	});

	describe('many', () => {
		it('expands all four abbreviations', () => {
			expect(displayLeaf('`', true)).toBe('quasiquote');
			expect(displayLeaf(',', true)).toBe('unquote');
			expect(displayLeaf(',@', true)).toBe('unquote-splicing');
		});
	});

	describe('boundary — substitution is by whole lexeme, never by prefix', () => {
		it('a symbol that merely starts with a quote is not expanded', () => {
			expect(displayLeaf("'x", true)).toBe("'x");
		});

		it('the splicing form does not degrade into the unquote name', () => {
			expect(displayLeaf(',@', true)).not.toBe('unquote');
		});

		it('a string literal keeps its quotes and is never expanded', () => {
			expect(displayLeaf('"\'"', true)).toBe('"\'"');
		});
	});

	describe('exception — only the table’s own entries expand, never an inherited member', () => {
		it.each(Object.getOwnPropertyNames(Object.prototype))(
			'a leaf spelled %s is handed back unchanged',
			(leaf) => {
				expect(displayLeaf(leaf, true)).toBe(leaf);
			},
		);
	});

	describe('simple — the substitution is one lexeme, not a structural change', () => {
		it('expanding never changes how many leaves there are', () => {
			expect(displayLeaf("'", true).split(' ')).toHaveLength(1);
		});
	});
});
