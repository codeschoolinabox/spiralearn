import { describe, expect, it } from 'vitest';

import isPrimitiveName from '../is-primitive-name.js';

describe('isPrimitiveName', () => {
	describe.skip('zero — the empty name', () => {
		it("'' → false", () => {
			expect(isPrimitiveName('')).toBe(false);
		});
	});

	describe.skip('one — a primitive and a non-primitive', () => {
		it("'car' → true", () => {
			expect(isPrimitiveName('car')).toBe(true);
		});

		it("'square' → false", () => {
			expect(isPrimitiveName('square')).toBe(false);
		});
	});

	describe.skip('many — every family the shelf supplies', () => {
		it.each([
			'+',
			'-',
			'*',
			'/',
			'remainder',
			'=',
			'<',
			'>',
			'<=',
			'>=',
			'not',
			'cons',
			'car',
			'cdr',
			'cadr',
			'caddr',
			'cadddr',
			'list',
			'null?',
			'pair?',
			'number?',
			'symbol?',
			'eq?',
			'set-car!',
			'set-cdr!',
		])('%s → true', (name) => {
			expect(isPrimitiveName(name)).toBe(true);
		});
	});

	describe.skip('boundaries — names the shelf does not supply', () => {
		it.each([
			'abs',
			'apply',
			'force',
			'delay',
			'define',
			'lambda',
			'if',
			'cond',
			'else',
			'and',
			'or',
			'let',
			'begin',
			'quote',
			'set!',
			'cons-stream',
			'cddr',
			'caar',
			'length',
			'display',
		])('%s → false', (name) => {
			expect(isPrimitiveName(name)).toBe(false);
		});

		it.each(['CAR', 'Car', 'car ', ' car', 'null'])(
			'%p → false (exact match only)',
			(name) => {
				expect(isPrimitiveName(name)).toBe(false);
			},
		);
	});

	describe.skip("interfaces — the learner's name is not a prototype key", () => {
		it.each(Object.getOwnPropertyNames(Object.prototype))(
			'%s → false',
			(name) => {
				expect(isPrimitiveName(name)).toBe(false);
			},
		);
	});
});
