import { describe, expect, it } from 'vitest';

import chainOf from './chain-of.js';

describe('chainOf', () => {
	describe('zero', () => {
		it.skip('no path at all is an empty chain, not a throw', () => {
			expect(chainOf(null)).toEqual([]);
			expect(chainOf()).toEqual([]);
		});

		it.skip('the root alone has no ancestry — the sequence is not a form', () => {
			expect(chainOf('$')).toEqual([]);
		});
	});

	describe('one', () => {
		it.skip('a top-level path is its own whole chain', () => {
			expect(chainOf('$.0')).toEqual(['$.0']);
		});
	});

	describe('many', () => {
		it.skip('outermost first, and the path itself is last', () => {
			expect(chainOf('$.0.1.2')).toEqual(['$.0', '$.0.1', '$.0.1.2']);
		});

		it.skip('a chain is as long as the path has steps', () => {
			expect(chainOf('$.3.2.1.0')).toHaveLength(4);
		});

		it.skip('every member but the last is a proper prefix of the path', () => {
			const chain = chainOf('$.0.1.2');
			for (const member of chain.slice(0, -1)) {
				expect('$.0.1.2'.startsWith(`${member}.`)).toBe(true);
			}
		});
	});

	describe('boundary', () => {
		it.skip('double-digit indices are not split apart', () => {
			expect(chainOf('$.10.11')).toEqual(['$.10', '$.10.11']);
		});
	});
});
