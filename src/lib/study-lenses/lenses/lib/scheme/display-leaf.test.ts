import { describe, expect, it } from 'vitest';

import displayLeaf from './display-leaf.js';

describe('displayLeaf', () => {
	describe('zero — expansion off is the identity', () => {
		it.skip('leaves a sugar head alone when not expanding', () => {
			expect(displayLeaf("'", false)).toBe("'");
		});

		it.skip('leaves an ordinary symbol alone either way', () => {
			expect(displayLeaf('square', false)).toBe('square');
			expect(displayLeaf('square', true)).toBe('square');
		});

		it.skip('an empty leaf survives expansion', () => {
			expect(displayLeaf('', true)).toBe('');
		});
	});

	describe('one', () => {
		it.skip('expands a quote head to its name', () => {
			expect(displayLeaf("'", true)).toBe('quote');
		});
	});

	describe('many', () => {
		it.skip('expands all four abbreviations', () => {
			expect(displayLeaf('`', true)).toBe('quasiquote');
			expect(displayLeaf(',', true)).toBe('unquote');
			expect(displayLeaf(',@', true)).toBe('unquote-splicing');
		});
	});

	describe('boundary — substitution is by whole lexeme, never by prefix', () => {
		it.skip('a symbol that merely starts with a quote is not expanded', () => {
			expect(displayLeaf("'x", true)).toBe("'x");
		});

		it.skip('the splicing form does not degrade into the unquote name', () => {
			expect(displayLeaf(',@', true)).not.toBe('unquote');
		});

		it.skip('a string literal keeps its quotes and is never expanded', () => {
			expect(displayLeaf('"\'"', true)).toBe('"\'"');
		});
	});

	describe('simple — the substitution is one lexeme, not a structural change', () => {
		it.skip('expanding never changes how many leaves there are', () => {
			expect(displayLeaf("'", true).split(' ')).toHaveLength(1);
		});
	});
});
