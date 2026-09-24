import { describe, expect, it } from 'vitest';
import detectExemption from '../detect-exemption.mjs';

describe('detectExemption', () => {
	describe('zero', () => {
		it.skip('no merge and no revert state is no exemption', () => {
			expect(detectExemption(message([]), state(false, null))).toBeNull();
		});
	});

	describe('one', () => {
		it.skip('a merge in progress is exempt', () => {
			expect(detectExemption(message([]), state(true, null))).toBe('merge');
		});

		it.skip('a pending revert whose commit the body names is exempt', () => {
			expect(
				detectExemption(
					message([`This reverts commit ${TARGET}.`]),
					state(false, TARGET),
				),
			).toBe('revert');
		});
	});

	describe('boundaries', () => {
		it.skip('a pending revert alone is not exempt', () => {
			expect(
				detectExemption(message(['work: …']), state(false, TARGET)),
			).toBeNull();
		});

		it.skip('a pending revert with a line naming another commit is not exempt', () => {
			expect(
				detectExemption(
					message([`This reverts commit ${OTHER}.`]),
					state(false, TARGET),
				),
			).toBeNull();
		});

		it.skip('the revert line with no pending revert is not exempt', () => {
			expect(
				detectExemption(
					message([`This reverts commit ${TARGET}.`]),
					state(false, null),
				),
			).toBeNull();
		});

		it.skip('an abbreviated commit name is not the full name', () => {
			expect(
				detectExemption(
					message([`This reverts commit ${TARGET.slice(0, 7)}.`]),
					state(false, TARGET),
				),
			).toBeNull();
		});

		it.skip('the revert line mid-line does not count', () => {
			expect(
				detectExemption(
					message([`as git says: This reverts commit ${TARGET}.`]),
					state(false, TARGET),
				),
			).toBeNull();
		});

		it.skip('a merge wins when both states exist', () => {
			expect(
				detectExemption(
					message([`This reverts commit ${TARGET}.`]),
					state(true, TARGET),
				),
			).toBe('merge');
		});
	});
});

function message(body: string[]) {
	return { subject: 'subject', body };
}

function state(isMerging: boolean, revertTarget: string | null) {
	return { isMerging, revertTarget };
}

const TARGET = 'c'.repeat(40);
const OTHER = 'd'.repeat(40);
