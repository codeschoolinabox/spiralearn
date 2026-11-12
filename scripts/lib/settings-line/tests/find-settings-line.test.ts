import { describe, expect, it } from 'vitest';
import findSettingsLine from '../find-settings-line.mjs';

describe('findSettingsLine', () => {
	describe('zero', () => {
		it('an empty body has no settings line', () => {
			expect(findSettingsLine([])).toBeNull();
		});
	});

	describe('one', () => {
		it('the canonical line is recognized, as written', () => {
			expect(findSettingsLine([CANONICAL])).toBe(CANONICAL);
		});
	});

	describe('many — every form in the record is recognized', () => {
		it.each([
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

		it("the recognized line is returned, not the body's first line", () => {
			expect(
				findSettingsLine([
					'what and why',
					'',
					'work: software · twin-doc: none · ceremony: full (AR-1 n/a, AR-2 ran) · prospective',
				]),
			).toBe(
				'work: software · twin-doc: none · ceremony: full (AR-1 n/a, AR-2 ran) · prospective',
			);
		});
	});

	describe('boundaries', () => {
		it('a line wrapped inside its paragraph is flattened', () => {
			expect(
				findSettingsLine([
					'work: software · twin-doc: machine +',
					'user · ceremony: full · prospective',
				]),
			).toBe(
				'work: software · twin-doc: machine + user · ceremony: full · prospective',
			);
		});

		it('an indented continuation line is joined with a single space', () => {
			expect(
				findSettingsLine([
					'work: software · twin-doc: machine +',
					'    user · prospective',
				]),
			).toBe('work: software · twin-doc: machine + user · prospective');
		});

		it('a twin-doc value holding a line separator is recognized, as written', () => {
			expect(
				findSettingsLine(['work: software · twin-doc: none · prospective']),
			).toBe('work: software · twin-doc: none · prospective');
		});

		it('the extent ends at the first direction word', () => {
			expect(
				findSettingsLine([
					`${CANONICAL} and more`,
					'Co-Authored-By: Claude <noreply@anthropic.com>',
				]),
			).toBe(CANONICAL);
		});

		it('a malformed line gives way to a later recognized one', () => {
			expect(
				findSettingsLine(['work: software · prospective', '', CANONICAL]),
			).toBe(CANONICAL);
		});

		it('a line with no direction word gives way to a later recognized one', () => {
			expect(
				findSettingsLine([
					'work: software · twin-doc: none · ceremony: medium',
					'',
					CANONICAL,
				]),
			).toBe(CANONICAL);
		});

		it('the first of two recognized lines is returned', () => {
			expect(
				findSettingsLine([
					CANONICAL,
					'',
					'work: curriculum authoring · twin-doc: none · retrospective',
				]),
			).toBe(CANONICAL);
		});

		it('an example line inside a fence is recognized', () => {
			expect(findSettingsLine(['```text', CANONICAL, '```'])).toBe(CANONICAL);
		});

		it.each([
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
			['separators alone as the values', 'work: · twin-doc: · prospective'],
			[
				'a separator alone as the work value',
				'work: · twin-doc: none · prospective',
			],
			[
				'a value of punctuation only, not the dot separator',
				'work: --- · twin-doc: none · prospective',
			],
			['a mention mid-line', `see ${CANONICAL}`],
			['backticks', `\`${CANONICAL}\``],
			['a quote marker', `> ${CANONICAL}`],
		])('%s is not recognized', (_case, line) => {
			expect(findSettingsLine([line])).toBeNull();
		});

		it('a separator alone before a ceremony key is recognized: ceremony is no dial key, so its text is the twin-doc value', () => {
			expect(
				findSettingsLine([
					'work: software · twin-doc: · ceremony: full · prospective',
				]),
			).toBe('work: software · twin-doc: · ceremony: full · prospective');
		});

		it('a line cut off from its continuation by a blank line is not recognized', () => {
			expect(
				findSettingsLine([
					'work: software · twin-doc: none ·',
					'',
					'prospective',
				]),
			).toBeNull();
		});

		it('a line cut off from its continuation by a whitespace-only line is not recognized', () => {
			expect(
				findSettingsLine([
					'work: software · twin-doc: none ·',
					'  \t',
					'prospective',
				]),
			).toBeNull();
		});
	});

	describe('boundaries — dial keys and placeholders', () => {
		it('a full dials line with every key is recognized, as written', () => {
			expect(findSettingsLine(['what and why', '', DIALS])).toBe(DIALS);
		});

		it('a ceremony: line from the record is still recognized', () => {
			expect(
				findSettingsLine([
					'work: software · twin-doc: machine · ceremony: medium (AR-3 n/a) · retrospective',
				]),
			).toBe(
				'work: software · twin-doc: machine · ceremony: medium (AR-3 n/a) · retrospective',
			);
		});

		it('a dial key after a non-separator does not end the twin-doc value', () => {
			expect(
				findSettingsLine([
					'work: software · twin-doc: (review: pending) · prospective',
				]),
			).toBe('work: software · twin-doc: (review: pending) · prospective');
		});

		it('a key only ending in a dial word does not end the twin-doc value', () => {
			expect(
				findSettingsLine([
					'work: software · twin-doc: pre-review: done · prospective',
				]),
			).toBe('work: software · twin-doc: pre-review: done · prospective');
		});

		it('a placeholder followed by a ceremony key is recognized: ceremony ends no twin-doc value, so the value is not wrapped', () => {
			expect(
				findSettingsLine([
					'work: software · twin-doc: <x> · ceremony: full · prospective',
				]),
			).toBe('work: software · twin-doc: <x> · ceremony: full · prospective');
		});

		it('a value opening with <…> but not wrapped in it is a value', () => {
			expect(
				findSettingsLine(['work: software · twin-doc: <x> none · prospective']),
			).toBe('work: software · twin-doc: <x> none · prospective');
		});

		it('a value holding a <…> part but not wrapped in one is a value', () => {
			expect(
				findSettingsLine([
					'work: software · twin-doc: none <see DEV.md> · prospective',
				]),
			).toBe('work: software · twin-doc: none <see DEV.md> · prospective');
		});

		it.each([
			[
				'an empty twin-doc: followed by a dial',
				'work: software · twin-doc: · ddd: on · tests: full · review: fresh · security: trace · prospective',
			],
			[
				'an empty twin-doc: followed directly by a dial',
				'work: software · twin-doc: ddd: on · prospective',
			],
			[
				'an empty twin-doc: before a comma and security:',
				'work: software · twin-doc: , security: trace · prospective',
			],
			[
				'an empty twin-doc: before a semicolon and tests:',
				'work: software · twin-doc: ; tests: full · prospective',
			],
			[
				'the fix placeholder copied unfilled as the twin-doc value',
				"work: software · twin-doc: <the module's standing value, or none> · ddd: on · tests: full · review: fresh · security: off · prospective",
			],
			[
				'a placeholder as the work value',
				'work: <x> · twin-doc: none · prospective',
			],
			[
				'a placeholder after a run of separators as the twin-doc value',
				'work: software · twin-doc: · <x> · prospective',
			],
			[
				'an empty twin-doc: followed by ddd: directly after a ·',
				'work: software · twin-doc: ·ddd: on · prospective',
			],
			[
				'an empty twin-doc: followed by security: directly after a comma',
				'work: software · twin-doc: ,security: trace · prospective',
			],
			[
				'an empty twin-doc: followed by tests: directly after a semicolon',
				'work: software · twin-doc: ;tests: full · prospective',
			],
			[
				'a <…> twin-doc value holding a line separator',
				'work: software · twin-doc: <x y> · prospective',
			],
		])('%s is not recognized', (_case, line) => {
			expect(findSettingsLine([line])).toBeNull();
		});
	});
});

const CANONICAL =
	'work: software · twin-doc: none · ceremony: medium · prospective';
const DIALS =
	'work: software · twin-doc: none · ddd: on · tests: full · review: fresh · security: trace · prospective';
