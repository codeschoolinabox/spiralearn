import { describe, expect, it } from 'vitest';

import isMintedPath from './is-minted-path.js';

describe('isMintedPath', () => {
	describe('zero', () => {
		it('the empty string is not minted', () => {
			expect(isMintedPath('')).toBe(false);
		});

		it('the bare root `$` is not minted', () => {
			expect(isMintedPath('$')).toBe(false);
		});
	});

	describe('one step', () => {
		it.each(['$.0', '$.1', '$.9', '$.10', '$.123'])('%p is minted', (path) => {
			expect(isMintedPath(path)).toBe(true);
		});
	});

	describe('many steps', () => {
		it.each(['$.0.0', '$.0.2.1', '$.10.2', '$.3.0.0.7'])(
			'%p is minted',
			(path) => {
				expect(isMintedPath(path)).toBe(true);
			},
		);
	});

	describe('near misses', () => {
		it.each([
			['$.', 'a dot with no index'],
			['$.0.', 'a trailing dot'],
			['$..0', 'an empty step'],
			['$.00', 'a leading zero'],
			['$.01', 'a leading zero before a digit'],
			['$.-1', 'a negative index'],
			['$.a', 'a letter for an index'],
			['$.1e2', 'an exponent'],
			['0.0', 'no `$`'],
			['$$.0', 'two `$`'],
			[' $.0', 'a leading space'],
			['$.0 ', 'a trailing space'],
			['$.0\n', 'a trailing newline'],
			['x$.0', 'text before the `$`'],
		])('%p is not minted (%s)', (path) => {
			expect(isMintedPath(path)).toBe(false);
		});
	});
});
