import { describe, expect, it } from 'vitest';
import findSettingsLine from '../find-settings-line.mjs';

describe('findSettingsLine', () => {
	describe('zero', () => {
		it.skip('an empty body has no settings line', () => {
			expect(findSettingsLine([])).toBeNull();
		});
	});

	describe('one', () => {
		it.skip('the canonical line is recognized, as written', () => {
			expect(findSettingsLine([CANONICAL])).toBe(CANONICAL);
		});
	});

	describe('many — every form in the record is recognized', () => {
		it.skip.each([
			[
				'a ceremony annotation',
				'work: software · twin-doc: none · ceremony: medium (AR-3 n/a) · prospective',
			],
			[
				'a many-part annotation',
				'work: software · twin-doc: none · ceremony: full (AR-1 n/a, AR-2 ran, AR-3 n/a; AR-4 n/a — transport) · prospective',
			],
			[
				'hyphen separators',
				'work: software - twin-doc: machine - ceremony: full - prospective',
			],
			[
				'dot separators',
				'work: software . twin-doc: none . ceremony: full . prospective',
			],
			[
				'a + list',
				'work: software · twin-doc: machine + user + data · ceremony: full · prospective',
			],
			[
				'no ceremony field',
				'work: curriculum authoring · twin-doc: none · retrospective',
			],
			[
				'an annotated work value',
				'work: planning artifact (the plan) · twin-doc: none · prospective',
			],
			[
				'a free-text ceremony value',
				'work: software · twin-doc: none · ceremony: none fired · prospective',
			],
			[
				'unset',
				'work: software · twin-doc: none · ceremony: unset · prospective',
			],
			[
				'indentation',
				'  work: software · twin-doc: none · ceremony: medium · prospective',
			],
		])('%s', (_form, line) => {
			expect(findSettingsLine(['what and why', '', line])).not.toBeNull();
		});
	});

	describe('boundaries', () => {
		it.skip('a line wrapped inside its paragraph is flattened', () => {
			expect(
				findSettingsLine([
					'work: software · twin-doc: machine +',
					'user · ceremony: full · prospective',
				]),
			).toBe(
				'work: software · twin-doc: machine + user · ceremony: full · prospective',
			);
		});

		it.skip('the extent ends at the first direction word', () => {
			expect(
				findSettingsLine([`${CANONICAL} and more`, 'ar-1 PROCEED 85%']),
			).toBe(CANONICAL);
		});

		it.skip('a malformed line gives way to a later recognized one', () => {
			expect(
				findSettingsLine(['work: software · prospective', '', CANONICAL]),
			).toBe(CANONICAL);
		});

		it.skip.each([
			['no twin-doc field', 'work: software · ceremony: medium · prospective'],
			[
				'no direction word',
				'work: software · twin-doc: none · ceremony: medium',
			],
			[
				'a direction word only inside another word',
				'work: software · twin-doc: none · prospectively',
			],
			['an empty work value', 'work:   twin-doc: none · prospective'],
			['a mention mid-line', `see ${CANONICAL}`],
			['backticks', `\`${CANONICAL}\``],
			['a quote marker', `> ${CANONICAL}`],
		])('%s is not recognized', (_case, line) => {
			expect(findSettingsLine([line])).toBeNull();
		});

		it.skip('a line cut off from its continuation by a blank line is not recognized', () => {
			expect(
				findSettingsLine([
					'work: software · twin-doc: none ·',
					'',
					'prospective',
				]),
			).toBeNull();
		});
	});
});

const CANONICAL =
	'work: software · twin-doc: none · ceremony: medium · prospective';
