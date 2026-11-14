import { describe, expect, it } from 'vitest';

import parseNumber from '../parse-number.js';

describe('parseNumber', () => {
	describe('zero — the degenerate numbers', () => {
		it("'0' → exact 0", () => {
			expect(parseNumber({ k: 'integer', l: '0' })).toStrictEqual({
				type: 'exact-integer',
				value: 0n,
			});
		});

		it("'0.' → inexact 0", () => {
			expect(parseNumber({ k: 'decimal', l: '0.' })).toStrictEqual({
				type: 'inexact-real',
				value: 0,
			});
		});
	});

	describe('one — a number of each kind', () => {
		it("'42' → exact 42", () => {
			expect(parseNumber({ k: 'integer', l: '42' })).toStrictEqual({
				type: 'exact-integer',
				value: 42n,
			});
		});

		it("'4.5' → inexact 4.5", () => {
			expect(parseNumber({ k: 'decimal', l: '4.5' })).toStrictEqual({
				type: 'inexact-real',
				value: 4.5,
			});
		});
	});

	describe('many — the lexeme decides the value', () => {
		it.each([
			['7', 7n],
			['-13', -13n],
			['+5', 5n],
			['007', 7n],
			['-0', 0n],
		])('integer %s → %s', (lexeme, expected) => {
			expect(parseNumber({ k: 'integer', l: lexeme })).toStrictEqual({
				type: 'exact-integer',
				value: expected,
			});
		});

		it.each([
			['3.', 3],
			['.1', 0.1],
			['-.5', -0.5],
			['+2.25', 2.25],
			['1e3', 1000],
			['2.5E-2', 0.025],
		])('decimal %s → %s', (lexeme, expected) => {
			expect(parseNumber({ k: 'decimal', l: lexeme })).toStrictEqual({
				type: 'inexact-real',
				value: expected,
			});
		});
	});

	describe('boundaries — magnitude', () => {
		it('an integer past 2^53 stays exact', () => {
			expect(
				parseNumber({ k: 'integer', l: '123456789012345678901234567890' }),
			).toStrictEqual({
				type: 'exact-integer',
				value: 123_456_789_012_345_678_901_234_567_890n,
			});
		});

		it("'1e400' → positive infinity", () => {
			expect(parseNumber({ k: 'decimal', l: '1e400' }).value).toBe(
				Number.POSITIVE_INFINITY,
			);
		});

		it("'-1e400' → negative infinity", () => {
			expect(parseNumber({ k: 'decimal', l: '-1e400' }).value).toBe(
				Number.NEGATIVE_INFINITY,
			);
		});

		it("'-0.0' → negative zero", () => {
			expect(
				Object.is(parseNumber({ k: 'decimal', l: '-0.0' }).value, -0),
			).toBe(true);
		});

		it("'1e-400' → positive zero", () => {
			expect(
				Object.is(parseNumber({ k: 'decimal', l: '1e-400' }).value, 0),
			).toBe(true);
		});

		it("'-1e-400' → negative zero", () => {
			expect(
				Object.is(parseNumber({ k: 'decimal', l: '-1e-400' }).value, -0),
			).toBe(true);
		});
	});

	describe('exceptions — an atom that is not a number', () => {
		it.each([
			['symbol', 'x'],
			['string', '42'],
			['boolean', '#t'],
		] as const)('a %s atom → TypeError', (kind, lexeme) => {
			expect(() => parseNumber({ k: kind, l: lexeme })).toThrow(TypeError);
		});

		it.each([
			['symbol', 'x'],
			['string', '42'],
			['boolean', '#t'],
		] as const)('a %s atom → the error names that kind', (kind, lexeme) => {
			expect(() => parseNumber({ k: kind, l: lexeme })).toThrow(kind);
		});
	});

	describe('interface — what it returns', () => {
		it.each([
			['integer', '42'],
			['decimal', '4.5'],
		] as const)('a %s atom → a frozen value', (kind, lexeme) => {
			expect(Object.isFrozen(parseNumber({ k: kind, l: lexeme }))).toBe(true);
		});

		it('the atom given is not frozen by the call', () => {
			const atom = { k: 'integer', l: '1' } as const;
			parseNumber(atom);
			expect(Object.isFrozen(atom)).toBe(false);
		});
	});
});
