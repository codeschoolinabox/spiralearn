import { describe, expect, it } from 'vitest';
import parseCommand from '../parse-command.mjs';

const NOT_RUN = { notRun: expect.any(String) };

describe('parseCommand', () => {
	describe('zero', () => {
		it.skip('an empty text is not run', () => {
			expect(parseCommand('')).toEqual(NOT_RUN);
		});

		it.skip('a text of spaces is not run', () => {
			expect(parseCommand('   ')).toEqual(NOT_RUN);
		});
	});

	describe('one', () => {
		it.skip('a one-stage git grep is its words', () => {
			expect(parseCommand('git grep -c x')).toEqual({
				stages: [['git', 'grep', '-c', 'x']],
			});
		});

		it.skip('a git ls-files listing is its words', () => {
			expect(parseCommand('git ls-files --others --exclude-standard')).toEqual({
				stages: [['git', 'ls-files', '--others', '--exclude-standard']],
			});
		});

		it.skip('a git grep over a folder, its pathspec after --, is its words', () => {
			expect(parseCommand('git grep -n x -- scripts')).toEqual({
				stages: [['git', 'grep', '-n', 'x', '--', 'scripts']],
			});
		});
	});

	describe('many', () => {
		it.skip('a | inside single quotes is not a stage split', () => {
			expect(parseCommand("git grep -n -e 'a|b' -- '*.md'")).toEqual({
				stages: [['git', 'grep', '-n', '-e', 'a|b', '--', '*.md']],
			});
		});

		it.skip('a two-stage pipeline splits on the unquoted |', () => {
			expect(parseCommand('git grep -c x | wc -l')).toEqual({
				stages: [
					['git', 'grep', '-c', 'x'],
					['wc', '-l'],
				],
			});
		});

		it.skip('five stages, every later command, are run', () => {
			expect(
				parseCommand('git grep -h x | sort | uniq -c | sort -rn | head -n 5'),
			).toEqual({
				stages: [
					['git', 'grep', '-h', 'x'],
					['sort'],
					['uniq', '-c'],
					['sort', '-rn'],
					['head', '-n', '5'],
				],
			});
		});

		it.skip('grep as a later stage is judged at a later position and run', () => {
			expect(parseCommand('git ls-files | grep x')).toEqual({
				stages: [
					['git', 'ls-files'],
					['grep', 'x'],
				],
			});
		});

		it.skip('the leading env -i LC_ALL=C PATH=/usr/bin:/bin words are dropped', () => {
			expect(
				parseCommand('env -i LC_ALL=C PATH=/usr/bin:/bin git grep -c x'),
			).toEqual({ stages: [['git', 'grep', '-c', 'x']] });
		});

		it.skip('a double-quoted pattern is one word', () => {
			expect(parseCommand('git grep -n "a b" -- scripts')).toEqual({
				stages: [['git', 'grep', '-n', 'a b', '--', 'scripts']],
			});
		});

		it.skip('quoted pieces join the word around them', () => {
			expect(parseCommand("git grep -e a'b c'd")).toEqual({
				stages: [['git', 'grep', '-e', 'ab cd']],
			});
		});

		it.skip('an empty quoted word is kept', () => {
			expect(parseCommand("git grep -c ''")).toEqual({
				stages: [['git', 'grep', '-c', '']],
			});
		});

		it.skip('a backslash outside quotes makes the next character literal', () => {
			expect(parseCommand('git grep -e a\\|b')).toEqual({
				stages: [['git', 'grep', '-e', 'a|b']],
			});
		});

		it.skip('a double-quoted backslash escapes a double quote', () => {
			expect(parseCommand('git grep -e "say \\"x\\""')).toEqual({
				stages: [['git', 'grep', '-e', 'say "x"']],
			});
		});
	});

	describe('boundaries', () => {
		it.skip('a single-quoted $(x) is a literal pattern for git grep', () => {
			expect(parseCommand("git grep '$(x)'")).toEqual({
				stages: [['git', 'grep', '$(x)']],
			});
		});

		it.skip('a single-quoted $(x) as the whole command is not run, its stage not allowed', () => {
			expect(parseCommand("'$(x)'")).toEqual(NOT_RUN);
		});

		it.skip('six stages are not run', () => {
			expect(
				parseCommand(
					'git grep -h x | sort | uniq -c | sort -rn | head -n 5 | wc -l',
				),
			).toEqual(NOT_RUN);
		});

		it.skip('an empty stage is not run', () => {
			expect(parseCommand('git grep x | | wc -l')).toEqual(NOT_RUN);
		});
	});

	describe('interfaces — each stage judged at its position', () => {
		it.skip.each([
			['a plain grep first', 'grep -e x README.md'],
			['a plain grep first with bundled letters', 'grep -cn x README.md'],
			[
				'a plain grep first after the dropped env words',
				'env -i LC_ALL=C PATH=/usr/bin:/bin grep -c x README.md',
			],
			['a recursive plain grep first', 'grep -rn x scripts'],
			['git as a later stage', 'git grep x | git grep y'],
			['a shell as a later stage', 'git grep x | sh'],
			['a refused option', 'git grep -O x'],
			['a later stage with an operand', 'git grep x | head file'],
		])('%s is not run: %s', (_name, text) => {
			expect(parseCommand(text)).toEqual(NOT_RUN);
		});
	});

	describe('interfaces — quotes removed before the stage is judged', () => {
		it.skip.each([
			['a single-quoted pager letter', "git grep -c '-O' x"],
			[
				'a double-quoted pager option in full',
				'git grep -c x "--open-files-in-pager=echo"',
			],
			['a pager bundle quoted in pieces', "git grep -c x -'O'echo"],
			[
				'a quoted option word after a -- taken as -e’s value',
				"git grep -e -- '-Oecho x'",
			],
			[
				'an option word after a -- taken as -e’s value',
				'git grep -e -- -Oecho',
			],
			[
				'a pager letter after a -- taken as a bundle’s value',
				'git grep -ie -- -O x',
			],
			[
				'a clean-filter option after a -- taken as -x’s value',
				'git ls-files -x -- -m',
			],
		])('%s is not run: %s', (_name, text) => {
			expect(parseCommand(text)).toEqual(NOT_RUN);
		});
	});

	describe('interfaces — the whole-command attacks, each not run', () => {
		it.skip.each([
			['a command substitution', 'git grep $(x)'],
			['backticks', 'git grep `x`'],
			['a double-quoted command substitution', 'git grep "$(x)"'],
			['an escaped dollar inside double quotes', 'git grep "\\$x"'],
			['a semicolon', 'git grep x; rm y'],
			['an and-list', 'git grep x && rm y'],
			['an output redirection', 'git grep x > out'],
			['an input redirection', 'git grep x < y'],
			['a background job', 'git grep x &'],
			['a subshell', '(git grep x)'],
			['an unquoted glob star', 'git grep x -- *.md'],
			['an unquoted question mark', 'git grep x -- a?.md'],
			['an unquoted bracket', 'git grep x -- [ab].md'],
			['an unquoted brace', 'git grep x -- {a,b}.md'],
			['an unquoted tilde', 'git grep x -- ~/y'],
			['an unquoted hash', 'git grep x #y'],
			['a leading assignment', 'FOO=1 git grep x'],
			['an env other than the dropped one', 'env FOO=1 git grep x'],
			['an unclosed single quote', "git grep 'x"],
			['an unclosed double quote', 'git grep "x'],
			['a trailing backslash', 'git grep x\\'],
		])('%s: %s', (_name, text) => {
			expect(parseCommand(text)).toEqual(NOT_RUN);
		});

		it.skip('a command holding NUL is not run', () => {
			expect(parseCommand(`git grep 'x${String.fromCharCode(0)}y'`)).toEqual(
				NOT_RUN,
			);
		});

		it.skip('a command holding a tab is not run', () => {
			expect(parseCommand(`git grep -c${String.fromCharCode(9)}x`)).toEqual(
				NOT_RUN,
			);
		});

		it.skip('a command holding an escape character inside single quotes is not run', () => {
			expect(parseCommand(`git grep '${String.fromCharCode(27)}[31m'`)).toEqual(
				NOT_RUN,
			);
		});
	});

	describe('exceptions — the reason names what refused it', () => {
		it.skip('names the refused option', () => {
			expect(parseCommand('git grep -O x')).toEqual({
				notRun: expect.stringContaining('-O'),
			});
		});

		it.skip('names the refused character', () => {
			expect(parseCommand('git grep x; rm y')).toEqual({
				notRun: expect.stringContaining(';'),
			});
		});

		it.skip('names the refused command', () => {
			expect(parseCommand('git grep x | sh')).toEqual({
				notRun: expect.stringContaining('sh'),
			});
		});

		it.skip('gives a first-stage plain grep’s reason', () => {
			expect(parseCommand('grep -c x README.md')).toEqual({
				notRun: expect.stringContaining(
					'a plain grep reads untracked and ignored files',
				),
			});
		});
	});
});
