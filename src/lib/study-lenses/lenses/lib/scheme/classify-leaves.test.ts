import { describe, expect, it } from 'vitest';

import skim from '../../../lib/scheming/skimming/skim.js';

import classifyLeaves from './classify-leaves.js';
import samples from './samples.js';

function classesOf(source: string) {
	const result = skim(source);
	return classifyLeaves(source, result.tree, result.spans);
}

describe('classifyLeaves', () => {
	describe('zero — no source, no classification', () => {
		it('a synthetic tree classifies nothing rather than guessing', () => {
			expect(
				Object.keys(classifyLeaves(null, [['define', 'x']], null)),
			).toEqual([]);
		});

		it('an empty source classifies nothing', () => {
			expect(Object.keys(classesOf(''))).toEqual([]);
		});

		it('the empty result is what forces structure-only colouring', () => {
			expect(
				classifyLeaves(null, [['a', 'b', 'c']], null)['$.0.0'],
			).toBeUndefined();
		});
	});

	describe('one', () => {
		it('an integer reports the lexer’s own kind', () => {
			expect(classesOf('42')['$.0']?.lexical).toBe('integer');
		});

		it('a string keeps its quotes and reports as a string', () => {
			expect(classesOf('"hi"')['$.0']?.lexical).toBe('string');
		});
	});

	describe('many — the two channels are orthogonal, and neither erases the other', () => {
		it('define in head position is special AND still a symbol', () => {
			const leaf = classesOf('(define x 1)')['$.0.0'];
			expect(leaf?.special).toBe(true);
			expect(leaf?.lexical).toBe('symbol');
		});

		it('define NOT in head position is a symbol and not special', () => {
			const leaf = classesOf('(list define)')['$.0.1'];
			expect(leaf?.special).toBe(false);
			expect(leaf?.lexical).toBe('symbol');
		});

		it('a symbol off the editorial list is never special, wherever it sits', () => {
			expect(classesOf('(frobnicate x)')['$.0.0']?.special).toBe(false);
		});

		it('a number in head position is not made special by position alone', () => {
			expect(classesOf('(1 2)')['$.0.0']?.special).toBe(false);
		});
	});

	describe('boundary', () => {
		it('a decimal is not an integer', () => {
			expect(classesOf('1.5')['$.0']?.lexical).toBe('decimal');
		});

		it('a boolean is a boolean', () => {
			expect(classesOf('#t')['$.0']?.lexical).toBe('boolean');
		});

		it('an unknown path misses rather than inheriting from the prototype', () => {
			const classes = classesOf('(a)');
			expect(classes['toString']).toBeUndefined();
			expect(Object.getPrototypeOf(classes)).toBeNull();
		});

		it('the result survives a round trip through JSON', () => {
			const classes = classesOf('(define x 1)');
			const serialized = JSON.stringify(classes);
			expect(JSON.parse(serialized)['$.0.0']).toEqual(classes['$.0.0']);
		});
	});

	describe('the corpus, including the six malformed fixtures', () => {
		it('every class it publishes carries a real lexer kind', () => {
			const kinds = new Set([
				'open',
				'close',
				'symbol',
				'integer',
				'decimal',
				'string',
				'boolean',
				'dot',
				'abbreviation',
				'datum-comment',
			]);
			for (const { label, source } of samples) {
				for (const [path, leaf] of Object.entries(classesOf(source))) {
					expect(`${label} ${path}: ${kinds.has(leaf?.lexical ?? '')}`).toBe(
						`${label} ${path}: true`,
					);
				}
			}
		});

		it('a malformed source still classifies the leaves that were lexed', () => {
			for (const { label, source } of samples.filter((row) =>
				row.label.startsWith('BROKEN'),
			)) {
				expect(() => classesOf(source)).not.toThrow();
				expect(`${label}: ${typeof classesOf(source)}`).toBe(
					`${label}: object`,
				);
			}
		});

		it('a leaf no token owns is ABSENT, never invented as a kind', () => {
			// The bench fell back to 'unknown' here, which is a classification the
			// lexer did not make. Absence says the same thing without inventing one.
			for (const { label, source } of samples) {
				for (const leaf of Object.values(classesOf(source))) {
					expect(`${label}: ${leaf === undefined || 'lexical' in leaf}`).toBe(
						`${label}: true`,
					);
				}
			}
		});
	});

	describe('exception — leniency', () => {
		it('a malformed source still classifies what it can', () => {
			expect(() => classesOf('(define x')).not.toThrow();
		});

		it('an unterminated string does not throw', () => {
			expect(() => classesOf('"foo (bar')).not.toThrow();
		});
	});
});
