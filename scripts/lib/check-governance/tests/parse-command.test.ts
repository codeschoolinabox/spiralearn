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

		it.skip('a grep with -e and a repository file is its words', () => {
			expect(parseCommand('grep -e x README.md')).toEqual({
				stages: [['grep', '-e', 'x', 'README.md']],
			});
		});

		it.skip('a grep with bundled no-value letters over a repository file is its words', () => {
			expect(parseCommand('grep -cn x README.md')).toEqual({
				stages: [['grep', '-cn', 'x', 'README.md']],
			});
		});

		it.skip('grep as a later stage, its pattern its only operand, is run', () => {
			expect(parseCommand('git ls-files | grep x')).toEqual({
				stages: [
					['git', 'ls-files'],
					['grep', 'x'],
				],
			});
		});

		it.skip('grep as a later stage with -e and no operand is run', () => {
			expect(parseCommand('git ls-files | grep -c -e x')).toEqual({
				stages: [
					['git', 'ls-files'],
					['grep', '-c', '-e', 'x'],
				],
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

		it.skip('the leading env -i LC_ALL=C PATH=/usr/bin:/bin words are dropped', () => {
			expect(
				parseCommand('env -i LC_ALL=C PATH=/usr/bin:/bin grep -c x README.md'),
			).toEqual({ stages: [['grep', '-c', 'x', 'README.md']] });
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

		it.skip('a value option takes the next word whatever it holds', () => {
			expect(parseCommand('git grep -e -O')).toEqual({
				stages: [['git', 'grep', '-e', '-O']],
			});
		});

		it.skip('a value letter may close a bundle, its value the next word', () => {
			expect(parseCommand('git grep -ie x')).toEqual({
				stages: [['git', 'grep', '-ie', 'x']],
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

		it.skip('head with a dash-and-digits count is run', () => {
			expect(parseCommand('git grep -h x | head -3')).toEqual({
				stages: [
					['git', 'grep', '-h', 'x'],
					['head', '-3'],
				],
			});
		});

		it.skip('sort with a key and a one-character separator is run', () => {
			expect(parseCommand("git grep -h x | sort -t ':' -k 2")).toEqual({
				stages: [
					['git', 'grep', '-h', 'x'],
					['sort', '-t', ':', '-k', '2'],
				],
			});
		});

		it.skip('sort with a separator of two characters is not run', () => {
			expect(parseCommand("git grep -h x | sort -t '::'")).toEqual(NOT_RUN);
		});

		it.skip('head with a count that is not digits is not run', () => {
			expect(parseCommand('git grep -h x | head -n +5')).toEqual(NOT_RUN);
		});

		it.skip('a grep pattern opening with / is not judged as a path', () => {
			expect(parseCommand("grep -c '/api' README.md")).toEqual({
				stages: [['grep', '-c', '/api', 'README.md']],
			});
		});

		it.skip('a grep with -e takes its first operand as a path', () => {
			expect(parseCommand('grep -e x /etc/passwd')).toEqual(NOT_RUN);
		});

		it.skip('a git grep with a --max-count value is run', () => {
			expect(parseCommand('git grep --max-count 1 x')).toEqual({
				stages: [['git', 'grep', '--max-count', '1', 'x']],
			});
		});

		it.skip('a long option with an attached =value is not run', () => {
			expect(parseCommand('git grep --max-count=1 x')).toEqual(NOT_RUN);
		});

		it.skip('a short value option with an attached value is not run', () => {
			expect(parseCommand('git grep -m5 x')).toEqual(NOT_RUN);
		});

		it.skip('an option after an operand is still judged', () => {
			expect(parseCommand('git grep x -O')).toEqual(NOT_RUN);
		});

		it.skip('a word after -- opening with a dash is an operand', () => {
			expect(parseCommand('git grep -e x -- -O')).toEqual({
				stages: [['git', 'grep', '-e', 'x', '--', '-O']],
			});
		});
	});

	describe('interfaces — the attacks, each not run', () => {
		it.skip.each([
			['an abbreviated pager option', 'git grep --open=echo x'],
			['a pager letter bundled after a no-value one', 'git grep -iOecho x'],
			['the pager letter alone', 'git grep -O x'],
			['the pager option in full', 'git grep --open-files-in-pager=x y'],
			['an external grep', 'git grep --ext-grep x'],
			['a git global config option', 'git -c core.pager=x grep y'],
			['a git global option before the subcommand', 'git --no-pager grep x'],
			['git log, outside the grammar', 'git log -S x'],
			['git show, outside the grammar', 'git show HEAD'],
			['a text filter', 'git grep --textconv x'],
			['a pattern file outside the repository', 'grep -f /etc/passwd x'],
			['an absolute path operand', 'grep x /etc/passwd'],
			['a parent-directory operand', 'grep x ../y'],
			['a recursive grep of the root', 'grep -r x /'],
			['a dereferencing recursive grep', 'grep -R x scripts'],
			['sort writing a file', 'git grep x | sort -o out'],
			['uniq with operands', 'git grep x | uniq a b'],
			['head with a file operand', 'git grep x | head file'],
			['a shell as a later stage', 'git grep x | sh'],
			['a command substitution', 'git grep $(x)'],
			['backticks', 'git grep `x`'],
			['a double-quoted command substitution', 'git grep "$(x)"'],
			['an escaped dollar inside double quotes', 'git grep "\\$x"'],
			['a semicolon', 'git grep x; rm y'],
			['an and-list', 'git grep x && rm y'],
			['an output redirection', 'git grep x > out'],
			['an input redirection', 'grep x < y'],
			['a background job', 'git grep x &'],
			['a subshell', '(git grep x)'],
			['an unquoted glob star', 'git grep x -- *.md'],
			['an unquoted question mark', 'git grep x -- a?.md'],
			['an unquoted bracket', 'git grep x -- [ab].md'],
			['an unquoted brace', 'git grep x -- {a,b}.md'],
			['an unquoted tilde', 'grep x ~/y'],
			['an unquoted hash', 'git grep x #y'],
			['a leading assignment', 'FOO=1 git grep x'],
			['an env other than the dropped one', 'env FOO=1 grep x'],
			['an unclosed single quote', "git grep 'x"],
			['an unclosed double quote', 'git grep "x'],
			['a trailing backslash', 'git grep x\\'],
			['node', 'node -e 1'],
			['npx', 'npx prettier --check x'],
			['npm', 'npm run lint'],
			['a later-stage command first', 'sort -rn'],
			['a single-quoted pager letter', "git grep -c '-O' x"],
			[
				'a double-quoted pager option in full',
				'git grep -c x "--open-files-in-pager=echo"',
			],
			['a pager bundle quoted in pieces', "git grep -c x -'O'echo"],
			['an absolute path before a later -e', 'grep /etc/passwd -e x'],
			[
				'an absolute path after an -e closing a bundle',
				'grep -ne x /etc/passwd',
			],
			['an absolute path after --regexp', 'grep --regexp x /etc/passwd'],
			['an absolute path after --', 'grep x -- /etc/passwd'],
			['a parent segment after -e and --', 'grep -e x -- a/../../b'],
			['the pager option abbreviated, no value', 'git grep --open x'],
			['a git global -C before the subcommand', 'git -C .. grep x'],
			['a search outside the index', 'git grep --no-index x'],
			['a git grep pattern file', 'git grep -f /etc/passwd x'],
			['a recursive grep with bundled letters', 'grep -rn x scripts'],
			['a long recursive grep', 'grep --recursive x scripts'],
			['a .git segment in a grep path', 'grep x .git/config'],
			['a .git segment in another case', 'grep x sub/.GIT/config'],
			['git ls-files reading through a clean filter', 'git ls-files -m'],
			['git ls-files reading modified files, long', 'git ls-files --modified'],
			[
				'a git global option before ls-files',
				'git -c core.fsmonitor=x ls-files',
			],
			['a later grep with a path operand', 'git ls-files | grep x README.md'],
			['a later grep with -e and an operand', 'git ls-files | grep -e x y'],
			['a later grep with no pattern', 'git ls-files | grep -c'],
			['a later recursive grep', 'git ls-files | grep -r x'],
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

		it.skip('names the refused path operand', () => {
			expect(parseCommand('grep x /etc/passwd')).toEqual({
				notRun: expect.stringContaining('/etc/passwd'),
			});
		});
	});
});
