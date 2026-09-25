import { describe, expect, it } from 'vitest';
import countPinMarkers from '../count-pin-markers.mjs';

describe('countPinMarkers', () => {
	describe('zero', () => {
		it('no test files count zero', () => {
			expect(countPinMarkers([])).toBe(0);
		});
	});

	describe('one', () => {
		it('one removed marker counts one', () => {
			expect(
				countPinMarkers([
					file('a.test.ts', lines(pin('rule'), ASSERT), ASSERT),
				]),
			).toBe(1);
		});

		it('one changed file holding no marker counts zero', () => {
			expect(
				countPinMarkers([
					file('a.test.ts', lines(ASSERT), lines(ASSERT, ASSERT)),
				]),
			).toBe(0);
		});
	});

	describe('many', () => {
		it('removals across files sum', () => {
			expect(
				countPinMarkers([
					file('a.test.ts', lines(pin('one'), ASSERT), ASSERT),
					file('b.test.ts', lines(pin('two'), ASSERT), ASSERT),
				]),
			).toBe(2);
		});

		it('unequal removals across files sum marker lines, not files', () => {
			expect(
				countPinMarkers([
					file('a.test.ts', lines(pin('one'), pin('two'), ASSERT), ASSERT),
					file('b.test.ts', lines(pin('three'), ASSERT), ASSERT),
				]),
			).toBe(3);
		});
	});

	describe('boundaries', () => {
		it('a pin moved within a file counts zero', () => {
			expect(
				countPinMarkers([
					file(
						'a.test.ts',
						lines(pin('rule'), ASSERT, ASSERT),
						lines(ASSERT, pin('rule'), ASSERT),
					),
				]),
			).toBe(0);
		});

		it('a pin moved across files counts zero', () => {
			expect(
				countPinMarkers([
					file('a.test.ts', lines(pin('rule'), ASSERT), ASSERT),
					file('b.test.ts', ASSERT, lines(pin('rule'), ASSERT)),
				]),
			).toBe(0);
		});

		it('a reworded pin counts zero', () => {
			expect(
				countPinMarkers([
					file(
						'a.test.ts',
						lines(pin('old reason'), ASSERT),
						lines(pin('new reason'), ASSERT),
					),
				]),
			).toBe(0);
		});

		it('an unrelated added marker masks a removal — the stated limit of counting', () => {
			expect(
				countPinMarkers([
					file('a.test.ts', lines(pin('removed'), ASSERT), ASSERT),
					file('b.test.ts', ASSERT, lines(pin('unrelated'), ASSERT)),
				]),
			).toBe(0);
		});

		it('a deleted test file counts every marker it held', () => {
			expect(
				countPinMarkers([
					file('gone.test.ts', lines(pin('a'), pin('b'), pin('c')), null),
				]),
			).toBe(3);
		});

		it('a new test file with a marker counts below zero', () => {
			expect(
				countPinMarkers([
					file('new.test.ts', null, lines(pin('fresh'), ASSERT)),
				]),
			).toBe(-1);
		});

		it('of two identical markers, one re-added, one counts', () => {
			expect(
				countPinMarkers([
					file('a.test.ts', lines(pin('same'), pin('same')), pin('same')),
				]),
			).toBe(1);
		});

		it('a marker after code on its line counts', () => {
			expect(
				countPinMarkers([
					file('a.test.ts', `${ASSERT} ${pin('trailing')}`, ASSERT),
				]),
			).toBe(1);
		});

		it('two markers on one line count as one marker line', () => {
			expect(
				countPinMarkers([
					file('a.test.ts', `${pin('same')} ${pin('same')}`, ASSERT),
				]),
			).toBe(1);
		});
	});
});

function file(path: string, baseText: string | null, indexText: string | null) {
	return { path, baseText, indexText };
}

function pin(reason: string): string {
	return `${MARKER}${reason})`;
}

function lines(...entries: string[]): string {
	return `${entries.join('\n')}\n`;
}

// WHY the marker is assembled: a test file whose source carried the marker
// whole would hold pins of its own, and the check under test would count
// them the day this file changed.
const MARKER = ['//', 'PINNED('].join(' ');
const ASSERT = 'expect(value).toBe(1);';
