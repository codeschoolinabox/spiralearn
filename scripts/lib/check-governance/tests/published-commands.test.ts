import { describe, expect, it } from 'vitest';
import checkPublishedCommands from '../published-commands.mjs';

describe('checkPublishedCommands', () => {
	describe('zero', () => {
		it.skip('no commands raise no finding', () => {
			expect(checkPublishedCommands([])).toEqual([]);
		});
	});

	describe('one', () => {
		it.skip('a command is one advisory at its path and line, its check published-commands, naming its text, to run by hand', () => {
			expect(
				checkPublishedCommands([
					{ path: 'DEV.md', line: 3, text: 'git grep -c x' },
				]),
			).toEqual([
				{
					path: 'DEV.md',
					line: 3,
					check: 'published-commands',
					severity: 'advisory',
					message:
						'published command `git grep -c x` — listed, not run: run it by hand only if it is the evidence for a claim and read-only',
				},
			]);
		});
	});

	describe('many', () => {
		it.skip('each command gets its advisory, in the commands’ order', () => {
			expect(
				checkPublishedCommands([
					{ path: 'HUMANS.md', line: 40, text: 'npm run lint' },
					{ path: 'DEV.md', line: 7, text: 'git ls-files | wc -l' },
				]).map((found) => found.message),
			).toEqual([
				'published command `npm run lint` — listed, not run: run it by hand only if it is the evidence for a claim and read-only',
				'published command `git ls-files | wc -l` — listed, not run: run it by hand only if it is the evidence for a claim and read-only',
			]);
		});

		it.skip('each finding is at its own command’s path', () => {
			expect(
				checkPublishedCommands([
					{ path: 'HUMANS.md', line: 1, text: 'git grep -c x' },
					{ path: 'DEV.md', line: 2, text: 'git grep -c y' },
				]).map((found) => found.path),
			).toEqual(['HUMANS.md', 'DEV.md']);
		});
	});

	describe('boundaries', () => {
		it.skip('a text holding a backtick passes through as written', () => {
			expect(
				checkPublishedCommands([
					{ path: 'A.md', line: 1, text: 'git grep -e `x`' },
				])[0]?.message,
			).toBe(
				'published command `git grep -e `x`` — listed, not run: run it by hand only if it is the evidence for a claim and read-only',
			);
		});
	});
});
