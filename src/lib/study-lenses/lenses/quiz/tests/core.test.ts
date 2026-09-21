import { describe, expect, it } from 'vitest';

import embody from '../../../languages/js/embodiments/js/index.js';
import quizCore from '../core.js';
import quizLens from '../index.jsx';

function gateOf(source: string) {
	return quizCore.applicability(embody(source).facts);
}

function gateOfScript(source: string) {
	return quizCore.applicability(embody(source, { type: 'script' }).facts);
}

describe('quiz core', () => {
	describe('the lens object', () => {
		it('names itself quiz', () => {
			expect(quizLens.name).toBe('quiz');
		});

		it('declares the source phase as its pedagogical target', () => {
			expect(quizLens.phase).toBe('source');
		});

		it('authors a label', () => {
			expect(quizLens.label.trim().length).toBeGreaterThan(0);
		});

		it('never draws its machine name as that label', () => {
			expect(quizLens.label).not.toBe(quizLens.name);
		});

		it('is frozen at construction', () => {
			expect(Object.isFrozen(quizLens)).toBe(true);
		});
	});

	describe('the gate serves a program it can ask trustworthy questions about', () => {
		it.skip('one statement within the level → true', () => {
			expect(gateOf('let count = 0;')).toBe(true);
		});

		it.skip('several statements within the level → true', () => {
			expect(gateOf('let count = 0;\ncount = count + 1;')).toBe(true);
		});

		it.skip('an empty program → true, because nothing about it is unserviceable', () => {
			expect(gateOf('')).toBe(true);
		});

		it.skip('a program of only a comment → true, for the same reason', () => {
			expect(gateOf('// nothing here')).toBe(true);
		});
	});

	describe('the gate declines what it cannot answer trustworthily', () => {
		it.skip('a program that does not parse → false', () => {
			expect(gateOf('let count = ;')).toBe(false);
		});

		it.skip('a function declaration → false, the grammar arm', () => {
			expect(gateOf('function f() {}')).toBe(false);
		});

		it.skip('a var declaration → false, the grammar arm', () => {
			expect(gateOf('var count = 0;')).toBe(false);
		});

		it.skip('a global the level does not admit → false, the vocabulary arm', () => {
			expect(gateOf('nonesuch();')).toBe(false);
		});

		it.skip('a program read as a script → false, even where nothing else is wrong', () => {
			expect(gateOfScript('let count = 0;')).toBe(false);
		});
	});

	describe('the gate is cheap to call and says nothing', () => {
		it.skip('returns a boolean rather than a promise', () => {
			expect(typeof gateOf('let count = 0;')).toBe('boolean');
		});

		it.skip('never throws — a stage that did not complete is a decline', () => {
			expect(() => gateOf('let count = ;')).not.toThrow();
		});

		it.skip('answers the same program the same way twice', () => {
			expect(gateOf('let count = 0;')).toBe(gateOf('let count = 0;'));
		});
	});

	describe('the configuration factory', () => {
		it.skip('no overrides resolves to an empty record', () => {
			expect(quizCore.config()).toEqual({});
		});

		it.skip('returns a frozen record', () => {
			expect(Object.isFrozen(quizCore.config())).toBe(true);
		});

		it.skip('preserves a key this lens does not read', () => {
			expect(quizCore.config({ unread: 'kept' }).unread).toBe('kept');
		});

		it.skip('preserves a null override rather than coercing it', () => {
			expect(quizCore.config({ categories: null }).categories).toBe(null);
		});

		it.skip('clones an array override, leaving the caller-side array mutable', () => {
			const overrides = { categories: ['identifier'] };
			quizCore.config(overrides);
			expect(Object.isFrozen(overrides.categories)).toBe(false);
		});
	});
});
