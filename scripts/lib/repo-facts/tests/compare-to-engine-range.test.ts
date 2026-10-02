import { describe, expect, it } from 'vitest';
import compareToEngineRange from '../compare-to-engine-range.mjs';

describe('compareToEngineRange', () => {
	describe('a >= range', () => {
		it.skip('places the floor itself within', () => {
			expect(compareToEngineRange('11.17.0', '>=11.17.0')).toBe('within');
		});

		it.skip('places a later major within', () => {
			expect(compareToEngineRange('12.0.0', '>=11.17.0')).toBe('within');
		});

		it.skip('places a version one patch below the floor outside', () => {
			expect(compareToEngineRange('11.17.0', '>=11.17.1')).toBe('outside');
		});

		it.skip('places a version one minor below the floor outside', () => {
			expect(compareToEngineRange('11.16.9', '>=11.17.0')).toBe('outside');
		});
	});

	describe('a caret range', () => {
		it.skip('places the floor itself within', () => {
			expect(compareToEngineRange('22.18.0', '^22.18.0')).toBe('within');
		});

		it.skip('places a later minor within', () => {
			expect(compareToEngineRange('22.19.0', '^22.18.0')).toBe('within');
		});

		it.skip('places a version one patch below the floor outside', () => {
			expect(compareToEngineRange('22.18.0', '^22.18.1')).toBe('outside');
		});

		it.skip('places an earlier minor outside', () => {
			expect(compareToEngineRange('22.17.9', '^22.18.0')).toBe('outside');
		});

		it.skip('places the next major outside', () => {
			expect(compareToEngineRange('23.0.0', '^22.18.0')).toBe('outside');
		});

		it.skip('compares version parts as numbers, not text', () => {
			expect(compareToEngineRange('22.9.0', '^22.18.0')).toBe('outside');
		});
	});

	describe('a || union', () => {
		it.skip('places a version meeting the first alternative within', () => {
			expect(compareToEngineRange('v22.18.0', '^22.18.0 || >=24.11.0')).toBe(
				'within',
			);
		});

		it.skip('places a version meeting the second alternative within', () => {
			expect(compareToEngineRange('v24.11.0', '^22.18.0 || >=24.11.0')).toBe(
				'within',
			);
		});

		it.skip('places a later major of a >= alternative within', () => {
			expect(compareToEngineRange('v25.0.0', '^22.18.0 || >=24.11.0')).toBe(
				'within',
			);
		});

		it.skip("places a version in the caret's major but below its floor outside", () => {
			expect(compareToEngineRange('v22.11.0', '^22.18.0 || >=24.11.0')).toBe(
				'outside',
			);
		});

		it.skip('places a version in the gap between the alternatives outside', () => {
			expect(compareToEngineRange('v23.1.0', '^22.18.0 || >=24.11.0')).toBe(
				'outside',
			);
		});

		it.skip('places a version below every alternative outside', () => {
			expect(compareToEngineRange('v20.11.0', '^22.18.0 || >=24.11.0')).toBe(
				'outside',
			);
		});
	});

	describe('version text', () => {
		it.skip('reads a version with a trailing newline', () => {
			expect(compareToEngineRange('11.20.0\n', '>=11.17.0')).toBe('within');
		});
	});

	describe('unparsed, never a verdict', () => {
		it.skip('reads an empty range as unparsed', () => {
			expect(compareToEngineRange('22.18.0', '')).toBe('unparsed');
		});

		it.skip('reads an empty version as unparsed', () => {
			expect(compareToEngineRange('', '>=11.17.0')).toBe('unparsed');
		});

		it.skip('reads a version missing its patch as unparsed', () => {
			expect(compareToEngineRange('22.18', '>=11.17.0')).toBe('unparsed');
		});

		it.skip('reads a prerelease version as unparsed', () => {
			expect(compareToEngineRange('22.18.0-rc.1', '^22.18.0')).toBe('unparsed');
		});

		it.skip('reads a range form it does not know as unparsed', () => {
			expect(compareToEngineRange('22.18.0', '~22.0.0')).toBe('unparsed');
		});

		it.skip('reads a known form followed by an unknown tail as unparsed', () => {
			expect(compareToEngineRange('12.0.0', '>=11.17.0 <12.0.0')).toBe(
				'unparsed',
			);
		});

		it.skip('reads a union with one unknown alternative as unparsed', () => {
			expect(compareToEngineRange('22.19.0', '^22.18.0 || ~24.0.0')).toBe(
				'unparsed',
			);
		});

		it.skip('reads a caret range on a zero major as unparsed', () => {
			expect(compareToEngineRange('0.2.0', '^0.1.0')).toBe('unparsed');
		});
	});
});
