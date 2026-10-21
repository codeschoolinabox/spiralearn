import { describe, expect, it } from 'vitest';
import readCommitDials from '../read-commit-dials.mjs';

describe('readCommitDials', () => {
	describe('zero', () => {
		it('an empty body → no-settings-line', () => {
			expect(readCommitDials([])).toEqual({ kind: 'no-settings-line' });
		});

		it('prose only → no-settings-line', () => {
			expect(readCommitDials(['what changed and why.'])).toEqual({
				kind: 'no-settings-line',
			});
		});

		it('a start line with no direction word → no-settings-line', () => {
			expect(readCommitDials(['work: software · twin-doc: none'])).toEqual({
				kind: 'no-settings-line',
			});
		});
	});

	describe('one', () => {
		it('no security key → level off', () => {
			expect(
				readCommitDials([
					'work: software · twin-doc: none · ddd: on · prospective',
				]),
			).toEqual({ kind: 'level', level: 'off' });
		});

		it('security: off → level off', () => {
			expect(readCommitDials([line('off')])).toEqual({
				kind: 'level',
				level: 'off',
			});
		});

		it('security: diff → level diff', () => {
			expect(readCommitDials([line('diff')])).toEqual({
				kind: 'level',
				level: 'diff',
			});
		});

		it('security: trace → level trace', () => {
			expect(readCommitDials([line('trace')])).toEqual({
				kind: 'level',
				level: 'trace',
			});
		});

		it('a line wrapped onto the next body line → still read, its level too', () => {
			expect(
				readCommitDials([
					'work: software · twin-doc: none · ddd: on · tests: full ·',
					'review: fresh · security: trace · prospective',
				]),
			).toEqual({ kind: 'level', level: 'trace' });
		});
	});

	describe('many', () => {
		it('two settings lines in two paragraphs → several', () => {
			expect(readCommitDials([line('off'), '', line('trace')])).toEqual({
				kind: 'several',
			});
		});

		it('two settings lines, the first with a ceremony key → several, the first that applies', () => {
			expect(
				readCommitDials([
					'work: software · twin-doc: none · ceremony: full · prospective',
					'',
					line('off'),
				]),
			).toEqual({ kind: 'several' });
		});

		it("two work: lines in one paragraph, only the second complete → the hook's one line, its level (merge blocker (a))", () => {
			expect(
				readCommitDials([
					'work: draft · twin-doc: none',
					'work: software · twin-doc: none · security: trace · prospective',
				]),
			).toEqual({ kind: 'level', level: 'trace' });
		});

		it("an unfinished work: line with a security key, then a complete one in its paragraph → the hook's level read over both, the key twice: no-level (merge blocker (a))", () => {
			expect(
				readCommitDials([
					'work: draft · twin-doc: none · security: trace',
					'work: software · twin-doc: none · security: diff · prospective',
				]),
			).toEqual({ kind: 'no-level' });
		});

		it("an unfinished work: line with a ceremony key, then a complete one in its paragraph → the counted line's reading, not retired (merge blocker (a))", () => {
			expect(
				readCommitDials([
					'work: draft · twin-doc: none · ceremony: full',
					'work: software · twin-doc: none · security: trace · prospective',
				]),
			).toEqual({ kind: 'level', level: 'trace' });
		});

		it('a complete settings line, then unfinished start lines either side of a prose line → one line, its level (a prose line starts no count)', () => {
			expect(
				readCommitDials([
					line('trace'),
					'work: draft',
					'what changed and why.',
					'work: draft again',
				]),
			).toEqual({ kind: 'level', level: 'trace' });
		});
	});

	describe('boundaries', () => {
		it('a ceremony key → retired', () => {
			expect(
				readCommitDials([
					'work: software · twin-doc: none · ceremony: full · prospective',
				]),
			).toEqual({ kind: 'retired' });
		});

		it('a ceremony key with a security key → retired before the level', () => {
			expect(
				readCommitDials([
					'work: software · twin-doc: none · ceremony: full · security: trace · prospective',
				]),
			).toEqual({ kind: 'retired' });
		});

		it('preceremony: is no key → its level', () => {
			expect(
				readCommitDials([
					'work: software · twin-doc: none · preceremony: x · security: diff · prospective',
				]),
			).toEqual({ kind: 'level', level: 'diff' });
		});

		it('a ceremony key after the direction word is not seen', () => {
			expect(
				readCommitDials([
					'work: software · twin-doc: none · security: diff · prospective · ceremony: full',
				]),
			).toEqual({ kind: 'level', level: 'diff' });
		});

		it('nosecurity: is no key → off', () => {
			expect(
				readCommitDials([
					'work: software · twin-doc: none · nosecurity: trace · prospective',
				]),
			).toEqual({ kind: 'level', level: 'off' });
		});

		it('a value in another case → no-level', () => {
			expect(readCommitDials([line('Trace')])).toEqual({ kind: 'no-level' });
		});

		it('a value that is no level, though a dial word → no-level', () => {
			expect(readCommitDials([line('full')])).toEqual({ kind: 'no-level' });
		});

		it('the key straight after a · → read', () => {
			expect(
				readCommitDials([
					'work: software · twin-doc: none ·security: trace · prospective',
				]),
			).toEqual({ kind: 'level', level: 'trace' });
		});

		it('an unknown value → no-level', () => {
			expect(readCommitDials([line('high')])).toEqual({ kind: 'no-level' });
		});

		it('an empty value → no-level', () => {
			expect(
				readCommitDials([
					'work: software · twin-doc: none · security: · prospective',
				]),
			).toEqual({ kind: 'no-level' });
		});

		it('the key twice, both readable → no-level', () => {
			expect(
				readCommitDials([
					'work: software · twin-doc: none · security: off · security: trace · prospective',
				]),
			).toEqual({ kind: 'no-level' });
		});

		it('the value after extra whitespace → read', () => {
			expect(
				readCommitDials([
					'work: software · twin-doc: none · security:   diff · prospective',
				]),
			).toEqual({ kind: 'level', level: 'diff' });
		});

		it('the value ended by a comma → read', () => {
			expect(
				readCommitDials([
					'work: software, twin-doc: none, security: trace, prospective',
				]),
			).toEqual({ kind: 'level', level: 'trace' });
		});

		it('a settings line indented → still a start line', () => {
			expect(readCommitDials([`   ${line('diff')}`])).toEqual({
				kind: 'level',
				level: 'diff',
			});
		});

		it('a quoted settings line after > → no start line', () => {
			expect(readCommitDials([`> ${line('diff')}`])).toEqual({
				kind: 'no-settings-line',
			});
		});
	});
});

function line(level: string) {
	return `work: software · twin-doc: none · ddd: on · tests: full · review: fresh · security: ${level} · prospective`;
}
