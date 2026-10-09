import { describe, expect, it } from 'vitest';
import checkPublishedCommands from '../published-commands.mjs';

describe('checkPublishedCommands', () => {
	describe('zero', () => {
		it.skip('no commands raise no finding when runs are given', () => {
			expect(checkPublishedCommands([], [])).toEqual([]);
		});

		it.skip('no commands raise no finding when nothing ran', () => {
			expect(checkPublishedCommands([], null)).toEqual([]);
		});
	});

	describe('one', () => {
		it.skip('a command that ran is one advisory at its line, naming its exit code', () => {
			expect(
				checkPublishedCommands(
					[
						{
							path: 'DEV.md',
							line: 3,
							text: 'git grep -c x',
							parsed: { stages: [['git', 'grep', '-c', 'x']] },
						},
					],
					[
						{
							exitCodes: [0],
							lineCount: 2,
							firstLines: ['a.txt:1', 'b.txt:1'],
							truncated: false,
						},
					],
				),
			).toEqual([
				{
					path: 'DEV.md',
					line: 3,
					check: 'published-commands',
					severity: 'advisory',
					message: expect.stringContaining('exit 0'),
				},
			]);
		});

		it.skip('a command that ran names its line count', () => {
			expect(
				checkPublishedCommands(
					[
						{
							path: 'DEV.md',
							line: 3,
							text: 'git grep -c x',
							parsed: { stages: [['git', 'grep', '-c', 'x']] },
						},
					],
					[
						{
							exitCodes: [0],
							lineCount: 2,
							firstLines: ['a.txt:1', 'b.txt:1'],
							truncated: false,
						},
					],
				),
			).toEqual([
				expect.objectContaining({
					message: expect.stringContaining('2 lines'),
				}),
			]);
		});

		it.skip('a command that ran names its first line', () => {
			expect(
				checkPublishedCommands(
					[
						{
							path: 'DEV.md',
							line: 3,
							text: 'git grep -c x',
							parsed: { stages: [['git', 'grep', '-c', 'x']] },
						},
					],
					[
						{
							exitCodes: [0],
							lineCount: 2,
							firstLines: ['a.txt:1', 'b.txt:1'],
							truncated: false,
						},
					],
				),
			).toEqual([
				expect.objectContaining({
					message: expect.stringContaining('first line: a.txt:1'),
				}),
			]);
		});

		it.skip('a command that ran names its text', () => {
			expect(
				checkPublishedCommands(
					[
						{
							path: 'DEV.md',
							line: 3,
							text: 'git grep -c x',
							parsed: { stages: [['git', 'grep', '-c', 'x']] },
						},
					],
					[
						{
							exitCodes: [0],
							lineCount: 2,
							firstLines: ['a.txt:1', 'b.txt:1'],
							truncated: false,
						},
					],
				),
			).toEqual([
				expect.objectContaining({
					message: expect.stringContaining('`git grep -c x`'),
				}),
			]);
		});

		it.skip('a refused command is one advisory naming its reason', () => {
			expect(
				checkPublishedCommands(
					[
						{
							path: 'DEV.md',
							line: 5,
							text: 'git log -S x',
							parsed: { notRun: 'git log is outside the runnable grammar' },
						},
					],
					[null],
				),
			).toEqual([
				{
					path: 'DEV.md',
					line: 5,
					check: 'published-commands',
					severity: 'advisory',
					message: expect.stringContaining(
						'not run: git log is outside the runnable grammar',
					),
				},
			]);
		});
	});

	describe('many', () => {
		it.skip('each command gets its advisory, in the commands’ order', () => {
			expect(
				checkPublishedCommands(
					[
						{
							path: 'DEV.md',
							line: 9,
							text: 'git grep -c x',
							parsed: { stages: [['git', 'grep', '-c', 'x']] },
						},
						{
							path: 'DEV.md',
							line: 2,
							text: 'git log -S x',
							parsed: { notRun: 'outside the grammar' },
						},
						{
							path: 'DEV.md',
							line: 4,
							text: 'git grep -c y',
							parsed: { stages: [['git', 'grep', '-c', 'y']] },
						},
					],
					[
						{
							exitCodes: [0],
							lineCount: 1,
							firstLines: ['a.txt:1'],
							truncated: false,
						},
						null,
						{
							exitCodes: [1],
							lineCount: 0,
							firstLines: [],
							truncated: false,
						},
					],
				).map((found) => found.line),
			).toEqual([9, 2, 4]);
		});

		it.skip('a pipeline’s exit codes are joined by a bar', () => {
			expect(
				checkPublishedCommands(
					[
						{
							path: 'DEV.md',
							line: 3,
							text: 'git grep -c x | wc -l',
							parsed: {
								stages: [
									['git', 'grep', '-c', 'x'],
									['wc', '-l'],
								],
							},
						},
					],
					[
						{
							exitCodes: [1, 0],
							lineCount: 1,
							firstLines: ['0'],
							truncated: false,
						},
					],
				),
			).toEqual([
				expect.objectContaining({
					message: expect.stringContaining('exit 1 | 0'),
				}),
			]);
		});
	});

	describe('boundaries', () => {
		it.skip('a killed stage’s exit code prints as killed', () => {
			expect(
				checkPublishedCommands(
					[
						{
							path: 'DEV.md',
							line: 3,
							text: 'grep x fifo',
							parsed: { stages: [['grep', 'x', 'fifo']] },
						},
					],
					[
						{
							exitCodes: [null],
							lineCount: null,
							firstLines: [],
							truncated: false,
						},
					],
				),
			).toEqual([
				expect.objectContaining({
					message: expect.stringContaining('exit killed'),
				}),
			]);
		});

		it.skip('an uncounted output prints as uncounted lines', () => {
			expect(
				checkPublishedCommands(
					[
						{
							path: 'DEV.md',
							line: 3,
							text: 'grep x big.txt',
							parsed: { stages: [['grep', 'x', 'big.txt']] },
						},
					],
					[
						{
							exitCodes: [null],
							lineCount: null,
							firstLines: ['xxxxxxxxxxxxxxx'],
							truncated: true,
						},
					],
				),
			).toEqual([
				expect.objectContaining({
					message: expect.stringContaining('uncounted lines'),
				}),
			]);
		});

		it.skip('a run with no output prints its first line as none', () => {
			expect(
				checkPublishedCommands(
					[
						{
							path: 'DEV.md',
							line: 3,
							text: 'grep zzz a.txt',
							parsed: { stages: [['grep', 'zzz', 'a.txt']] },
						},
					],
					[
						{
							exitCodes: [1],
							lineCount: 0,
							firstLines: [],
							truncated: false,
						},
					],
				),
			).toEqual([
				expect.objectContaining({ message: expect.stringContaining('(none)') }),
			]);
		});
	});

	describe('interfaces — nothing ran', () => {
		it.skip('a runnable command is listed as not run', () => {
			expect(
				checkPublishedCommands(
					[
						{
							path: 'DEV.md',
							line: 3,
							text: 'git grep -c x',
							parsed: { stages: [['git', 'grep', '-c', 'x']] },
						},
					],
					null,
				)[0],
			).toEqual({
				path: 'DEV.md',
				line: 3,
				check: 'published-commands',
				severity: 'advisory',
				message: expect.stringContaining('listed, not run'),
			});
		});

		it.skip('a refused command keeps its reason', () => {
			expect(
				checkPublishedCommands(
					[
						{
							path: 'DEV.md',
							line: 5,
							text: 'git log -S x',
							parsed: { notRun: 'git log is outside the runnable grammar' },
						},
					],
					null,
				)[0],
			).toEqual(
				expect.objectContaining({
					message: expect.stringContaining(
						'not run: git log is outside the runnable grammar',
					),
				}),
			);
		});

		it.skip('one more advisory, last, says how to run them, at the first command', () => {
			expect(
				checkPublishedCommands(
					[
						{
							path: 'DEV.md',
							line: 7,
							text: 'git grep -c x',
							parsed: { stages: [['git', 'grep', '-c', 'x']] },
						},
						{
							path: 'HUMANS.md',
							line: 2,
							text: 'git log -S x',
							parsed: { notRun: 'outside the grammar' },
						},
					],
					null,
				).at(-1),
			).toEqual({
				path: 'DEV.md',
				line: 7,
				check: 'published-commands',
				severity: 'advisory',
				message:
					'published commands listed, not run: pass --run-published, with CI unset',
			});
		});

		it.skip('two commands and nothing run are three advisories', () => {
			expect(
				checkPublishedCommands(
					[
						{
							path: 'DEV.md',
							line: 3,
							text: 'git grep -c x',
							parsed: { stages: [['git', 'grep', '-c', 'x']] },
						},
						{
							path: 'DEV.md',
							line: 5,
							text: 'git log -S x',
							parsed: { notRun: 'outside the grammar' },
						},
					],
					null,
				),
			).toHaveLength(3);
		});
	});

	describe('exceptions', () => {
		it.skip('runs of another length than the commands throw', () => {
			expect(() =>
				checkPublishedCommands(
					[
						{
							path: 'DEV.md',
							line: 3,
							text: 'git grep -c x',
							parsed: { stages: [['git', 'grep', '-c', 'x']] },
						},
						{
							path: 'DEV.md',
							line: 5,
							text: 'git log -S x',
							parsed: { notRun: 'outside the grammar' },
						},
					],
					[
						{
							exitCodes: [0],
							lineCount: 2,
							firstLines: ['a.txt:1'],
							truncated: false,
						},
					],
				),
			).toThrow();
		});
	});
});
