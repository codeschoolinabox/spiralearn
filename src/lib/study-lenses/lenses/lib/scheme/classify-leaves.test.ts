import { describe, expect, it } from 'vitest';

import skim from '../../../lib/scheming/skimming/skim.js';

import classifyLeaves from './classify-leaves.js';

function classesOf(source: string) {
	const result = skim(source);
	return classifyLeaves(source, result.tree, result.spans);
}

describe('classifyLeaves', () => {
	describe('zero — no source, no classification', () => {
		it.skip('a synthetic tree classifies nothing rather than guessing', () => {
			expect(
				Object.keys(classifyLeaves(null, [['define', 'x']], null)),
			).toEqual([]);
		});

		it.skip('an empty source classifies nothing', () => {
			expect(Object.keys(classesOf(''))).toEqual([]);
		});

		it.skip('the empty result is what forces structure-only colouring', () => {
			expect(
				classifyLeaves(null, [['a', 'b', 'c']], null)['$.0.0'],
			).toBeUndefined();
		});
	});

	describe('one', () => {
		it.skip('an integer reports the lexer’s own kind', () => {
			expect(classesOf('42')['$.0']?.lexical).toBe('integer');
		});

		it.skip('a string keeps its quotes and reports as a string', () => {
			expect(classesOf('"hi"')['$.0']?.lexical).toBe('string');
		});
	});

	describe('many — the two channels are orthogonal, and neither erases the other', () => {
		it.skip('define in head position is special AND still a symbol', () => {
			const leaf = classesOf('(define x 1)')['$.0.0'];
			expect(leaf?.special).toBe(true);
			expect(leaf?.lexical).toBe('symbol');
		});

		it.skip('define NOT in head position is a symbol and not special', () => {
			const leaf = classesOf('(list define)')['$.0.1'];
			expect(leaf?.special).toBe(false);
			expect(leaf?.lexical).toBe('symbol');
		});

		it.skip('a symbol off the editorial list is never special, wherever it sits', () => {
			expect(classesOf('(frobnicate x)')['$.0.0']?.special).toBe(false);
		});

		it.skip('a number in head position is not made special by position alone', () => {
			expect(classesOf('(1 2)')['$.0.0']?.special).toBe(false);
		});
	});

	describe('boundary', () => {
		it.skip('a decimal is not an integer', () => {
			expect(classesOf('1.5')['$.0']?.lexical).toBe('decimal');
		});

		it.skip('a boolean is a boolean', () => {
			expect(classesOf('#t')['$.0']?.lexical).toBe('boolean');
		});

		it.skip('an unknown path misses rather than inheriting from the prototype', () => {
			const classes = classesOf('(a)');
			expect(classes['toString']).toBeUndefined();
			expect(Object.getPrototypeOf(classes)).toBeNull();
		});

		it.skip('the result survives a round trip through JSON', () => {
			const classes = classesOf('(define x 1)');
			const serialized = JSON.stringify(classes);
			expect(JSON.parse(serialized)['$.0.0']).toEqual(classes['$.0.0']);
		});
	});

	describe('exception — leniency', () => {
		it.skip('a malformed source still classifies what it can', () => {
			expect(() => classesOf('(define x')).not.toThrow();
		});

		it.skip('an unterminated string does not throw', () => {
			expect(() => classesOf('"foo (bar')).not.toThrow();
		});
	});
});
