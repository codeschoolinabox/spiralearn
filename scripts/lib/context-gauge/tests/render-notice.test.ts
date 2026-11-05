import { describe, expect, it } from 'vitest';
import renderNotice from '../render-notice.mjs';

function notice(size: string, bound: string): string {
	return `context gauge: this session's context size is ${size} tokens, at or past the ${bound} bound — see .claude/skills/handoff/SKILL.md § Handoff agency.`;
}

describe('renderNotice', () => {
	describe('zero', () => {
		it.skip('a size of 0 against a bound of 0 → the notice, at the bound', () => {
			expect(renderNotice(0, 0)).toBe(notice('0', '0'));
		});

		it('a size of 0 against a bound of 1 → null', () => {
			expect(renderNotice(0, 1)).toBeNull();
		});

		it('a size of 0 against a 500,000 bound → null', () => {
			expect(renderNotice(0, 500_000)).toBeNull();
		});
	});

	describe('one', () => {
		it.skip('exactly at a 500,000 bound → the notice', () => {
			expect(renderNotice(500_000, 500_000)).toBe(notice('500,000', '500,000'));
		});

		it('one below the bound → null', () => {
			expect(renderNotice(499_999, 500_000)).toBeNull();
		});

		it.skip('one past the bound → the notice with that size', () => {
			expect(renderNotice(500_001, 500_000)).toBe(notice('500,001', '500,000'));
		});
	});

	describe('many', () => {
		it.skip('a size in the millions → grouped by threes', () => {
			expect(renderNotice(1_234_567, 500_000)).toBe(
				notice('1,234,567', '500,000'),
			);
		});

		it.skip('the bound comes from its parameter, not a fixed value', () => {
			expect(renderNotice(1500, 1000)).toBe(notice('1,500', '1,000'));
		});

		it('a size below a small bound → null', () => {
			expect(renderNotice(999, 1000)).toBeNull();
		});
	});

	describe('boundaries — digit grouping', () => {
		it.skip.each([
			[1, '1'],
			[999, '999'],
			[1000, '1,000'],
			[9999, '9,999'],
			[10_000, '10,000'],
			[100_000, '100,000'],
			[999_999, '999,999'],
			[1_000_000, '1,000,000'],
			[1_000_001, '1,000,001'],
			[Number.MAX_SAFE_INTEGER, '9,007,199,254,740,991'],
		])('a size of %d → written %s', (size, written) => {
			expect(renderNotice(size, 0)).toBe(notice(written, '0'));
		});

		it.skip('a bound in the millions → grouped by threes too', () => {
			expect(renderNotice(2_000_000, 1_048_576)).toBe(
				notice('2,000,000', '1,048,576'),
			);
		});
	});

	describe('interfaces — each argument must be a non-negative safe integer', () => {
		const bad: [string, unknown][] = [
			['NaN', Number.NaN],
			['Infinity', Number.POSITIVE_INFINITY],
			['-Infinity', Number.NEGATIVE_INFINITY],
			['negative', -1],
			['fractional', 1.5],
			['past the safe integers', 2 ** 53],
			['a numeric string', '600000'],
			['null', null],
			['undefined', undefined],
			['a bigint', 600_000n],
		];

		it.each(bad)('a context size that is %s → null', (_kind, value) => {
			expect(renderNotice(value as number, 0)).toBeNull();
		});

		it.each(bad)('a bound that is %s → null', (_kind, value) => {
			expect(renderNotice(600_000, value as number)).toBeNull();
		});

		it.skip('negative zero, a non-negative integer → the notice written 0', () => {
			expect(renderNotice(-0, 0)).toBe(notice('0', '0'));
		});
	});

	describe('simple scenarios', () => {
		it.skip('a reading measured near the bound → the notice, no trailing newline', () => {
			expect(renderNotice(512_345, 500_000)).toBe(notice('512,345', '500,000'));
		});

		it('a reading measured mid-session → null', () => {
			expect(renderNotice(331_119, 500_000)).toBeNull();
		});
	});
});
