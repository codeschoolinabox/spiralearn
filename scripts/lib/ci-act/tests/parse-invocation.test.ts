import { describe, expect, it } from 'vitest';
import parseInvocation from '../parse-invocation.mjs';

describe('parseInvocation', () => {
	describe('zero', () => {
		it.skip('no arguments is push mode with no given commit', () => {
			expect(parseInvocation([])).toEqual({
				ok: true,
				invocation: { mode: 'push', givenCommit: null },
			});
		});
	});

	describe('one', () => {
		it.skip('--tree is tree mode', () => {
			expect(parseInvocation(['--tree'])).toEqual({
				ok: true,
				invocation: { mode: 'tree' },
			});
		});

		it.skip('--head with a full object name is push mode with that commit', () => {
			expect(parseInvocation(['--head', SHA1])).toEqual({
				ok: true,
				invocation: { mode: 'push', givenCommit: SHA1 },
			});
		});
	});

	describe('boundaries', () => {
		it.skip('a 64-digit object name is a full object name', () => {
			expect(parseInvocation(['--head', SHA256])).toEqual({
				ok: true,
				invocation: { mode: 'push', givenCommit: SHA256 },
			});
		});

		it.skip('--tree given twice is still tree mode', () => {
			expect(parseInvocation(['--tree', '--tree'])).toEqual({
				ok: true,
				invocation: { mode: 'tree' },
			});
		});

		it.skip('an abbreviated object name is refused', () => {
			expect(parseInvocation(['--head', SHA1.slice(0, 12)])).toMatchObject({
				ok: false,
			});
		});

		it.skip('an uppercase object name is refused', () => {
			expect(parseInvocation(['--head', SHA1.toUpperCase()])).toMatchObject({
				ok: false,
			});
		});

		it.skip('--head as the last argument is refused', () => {
			expect(parseInvocation(['--head'])).toMatchObject({ ok: false });
		});

		it.skip('--head followed by another flag is refused', () => {
			expect(parseInvocation(['--head', '--tree'])).toMatchObject({
				ok: false,
			});
		});
	});

	describe('exceptions', () => {
		it.skip('a second --head is refused', () => {
			expect(parseInvocation(['--head', SHA1, '--head', SHA256])).toMatchObject(
				{ ok: false },
			);
		});

		it.skip('an argument it does not know is refused', () => {
			expect(parseInvocation(['--verbose'])).toMatchObject({ ok: false });
		});

		it.skip('--head joined to its name with = is refused', () => {
			expect(parseInvocation([`--head=${SHA1}`])).toMatchObject({
				ok: false,
			});
		});

		it.skip('a bare object name is refused', () => {
			expect(parseInvocation([SHA1])).toMatchObject({ ok: false });
		});

		it.skip('--head with --tree is refused', () => {
			expect(parseInvocation(['--tree', '--head', SHA1])).toMatchObject({
				ok: false,
			});
		});
	});

	describe('interfaces', () => {
		it.skip('a refusal names what failed', () => {
			expect(parseInvocation(['--head'])).toMatchObject({
				failure: expect.stringContaining('--head'),
			});
		});

		it.skip('a refusal names the argument it does not know', () => {
			expect(parseInvocation(['--haed', SHA1])).toMatchObject({
				failure: expect.stringContaining('--haed'),
			});
		});

		it.skip('a refusal names its fix', () => {
			expect(parseInvocation(['--tree', '--head', SHA1])).toMatchObject({
				fix: expect.stringContaining('--tree'),
			});
		});
	});
});

const SHA1 = 'a'.repeat(40);
const SHA256 = 'b'.repeat(64);
