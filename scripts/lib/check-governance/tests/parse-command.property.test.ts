import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import parseCommand from '../parse-command.mjs';

const RUNNABLE = [
	'git grep -c x',
	"git grep -n -e 'a|b' -- '*.md'",
	'git grep -c x | wc -l',
	'git ls-files --others --exclude-standard',
	'git grep -n x -- scripts',
	'env -i LC_ALL=C PATH=/usr/bin:/bin grep -c x README.md',
	'git grep -h x | sort | uniq -c | sort -rn | head -n 5',
];

const METACHARACTERS = [
	';',
	'&',
	'>',
	'<',
	'(',
	')',
	'$',
	'`',
	'*',
	'?',
	'[',
	'{',
	'}',
	'~',
	'#',
];

function tokenSoup() {
	return fc
		.array(
			fc.constantFrom(
				'git',
				'grep',
				'ls-files',
				'log',
				'env',
				'-i',
				'LC_ALL=C',
				'PATH=/usr/bin:/bin',
				'FOO=1',
				'|',
				'-n',
				'-c',
				'-O',
				'-iOecho',
				'--open=echo',
				'-e',
				'x',
				"'a b'",
				'"c d"',
				'--',
				'scripts',
				'/etc/passwd',
				'../y',
				'sort',
				'-rn',
				'uniq',
				'wc',
				'-l',
				'head',
				'5',
				'sh',
				'node',
			),
			{ maxLength: 14 },
		)
		.map((words) => words.join(' '));
}

describe('parseCommand — properties', () => {
	it.skip('no stages result ever opens with a command but git or grep', () => {
		fc.assert(
			fc.property(tokenSoup(), (text) => {
				const parsed = parseCommand(text);
				return (
					!('stages' in parsed) || ['git', 'grep'].includes(parsed.stages[0][0])
				);
			}),
		);
	});

	it.skip('no stages result ever opens with git and a subcommand but grep or ls-files', () => {
		fc.assert(
			fc.property(tokenSoup(), (text) => {
				const parsed = parseCommand(text);
				return (
					!('stages' in parsed) ||
					parsed.stages[0][0] !== 'git' ||
					['grep', 'ls-files'].includes(parsed.stages[0][1])
				);
			}),
		);
	});

	it.skip('no stages result ever holds a later stage but grep, wc, sort, uniq, head or tail', () => {
		fc.assert(
			fc.property(tokenSoup(), (text) => {
				const parsed = parseCommand(text);
				return (
					!('stages' in parsed) ||
					parsed.stages
						.slice(1)
						.every((stage) =>
							['grep', 'wc', 'sort', 'uniq', 'head', 'tail'].includes(stage[0]),
						)
				);
			}),
		);
	});

	it.skip('no stages result ever holds more than five stages', () => {
		fc.assert(
			fc.property(tokenSoup(), (text) => {
				const parsed = parseCommand(text);
				return !('stages' in parsed) || parsed.stages.length <= 5;
			}),
		);
	});

	it.skip('a later stage given any positional argument is never run', () => {
		fc.assert(
			fc.property(
				fc.constantFrom('wc', 'sort', 'uniq', 'head', 'tail'),
				fc.stringMatching(/^[a-z./][a-z0-9./]{0,8}$/),
				(command, word) => {
					expect(parseCommand(`git grep -c x | ${command} ${word}`)).toEqual({
						notRun: expect.any(String),
					});
				},
			),
		);
	});

	it.skip('an unquoted metacharacter appended to a runnable command is never run', () => {
		fc.assert(
			fc.property(
				fc.constantFrom(...RUNNABLE),
				fc.constantFrom(...METACHARACTERS),
				(runnable, metacharacter) => {
					expect(parseCommand(`${runnable} ${metacharacter}`)).toEqual({
						notRun: expect.any(String),
					});
				},
			),
		);
	});

	it.skip('a single-quoted operand of any characters but the quote, a control character or a leading dash is one literal word', () => {
		fc.assert(
			fc.property(
				fc
					.string()
					.filter(
						(word) =>
							!word.includes("'") &&
							!word.startsWith('-') &&
							!/\p{Cc}/u.test(word),
					),
				(word) => {
					expect(parseCommand(`git grep -c '${word}'`)).toEqual({
						stages: [['git', 'grep', '-c', word]],
					});
				},
			),
		);
	});

	it.skip('a stage-1 command outside git and grep is never run', () => {
		fc.assert(
			fc.property(
				fc
					.stringMatching(/^[a-z][a-z0-9-]{0,8}$/)
					.filter((command) => !['git', 'grep', 'env'].includes(command)),
				(command) => {
					expect(parseCommand(`${command} -c x`)).toEqual({
						notRun: expect.any(String),
					});
				},
			),
		);
	});

	it.skip('every option of a runnable git grep is an allowlisted spelling or a bundle of allowlisted letters', () => {
		fc.assert(
			fc.property(
				fc.array(fc.constantFrom(...GIT_GREP_OPTION_POOL), { maxLength: 5 }),
				(options) => {
					const parsed = parseCommand(`git grep ${options.join(' ')} x`);
					return (
						!('stages' in parsed) ||
						parsed.stages[0]
							.filter((word) => word.startsWith('-'))
							.every(isAllowedGitGrepOption)
					);
				},
			),
		);
	});

	it.skip('no path of a runnable grep opens with /, holds .. or has a .git segment', () => {
		fc.assert(
			fc.property(
				fc.array(fc.constantFrom('-n', '-c', '-i', '-e y', '--regexp y'), {
					maxLength: 3,
				}),
				fc.array(fc.constantFrom(...GREP_PATH_POOL), { maxLength: 3 }),
				fc.boolean(),
				(options, paths, separated) => {
					const parsed = parseCommand(
						`grep ${options.join(' ')} x ${separated ? '-- ' : ''}${paths.join(' ')}`,
					);
					return (
						!('stages' in parsed) ||
						parsed.stages[0].every(
							(word) =>
								!word.startsWith('/') &&
								!word.includes('..') &&
								!/(^|\/)\.git(\/|$)/i.test(word),
						)
					);
				},
			),
		);
	});
});

const GIT_GREP_NO_VALUE = [
	'-n',
	'--line-number',
	'-c',
	'--count',
	'-l',
	'--files-with-matches',
	'-L',
	'--files-without-match',
	'-i',
	'--ignore-case',
	'-I',
	'-w',
	'--word-regexp',
	'-v',
	'--invert-match',
	'-h',
	'-H',
	'-E',
	'--extended-regexp',
	'-F',
	'--fixed-strings',
	'-G',
	'--basic-regexp',
	'-P',
	'--perl-regexp',
	'-o',
	'--only-matching',
	'-q',
	'--quiet',
	'-z',
	'--null',
	'--cached',
	'--full-name',
	'--column',
	'--all-match',
	'--heading',
	'--break',
];

const GIT_GREP_VALUE = [
	'-e',
	'-m',
	'--max-count',
	'-A',
	'--after-context',
	'-B',
	'--before-context',
	'-C',
	'--context',
	'--max-depth',
];

const GIT_GREP_OPTION_POOL = [
	'-n',
	'--count',
	'-in',
	'-iO',
	'-O',
	'--open',
	'--open=echo',
	'--no-index',
	'-f /etc/passwd',
	'--textconv',
	'--ext-grep',
	'-C 2',
	'-m 1',
	'-m1',
	'--max-count=1',
	'--max-depth 2',
	'-e y',
	'-ie y',
	'-ei y',
	"'-O'",
	'-P',
	'--cou',
	'-h',
];

const GREP_PATH_POOL = [
	'README.md',
	'scripts',
	'/etc/passwd',
	'../y',
	'a/../b',
	'.git/config',
	'sub/.GIT/config',
	'a.git/b',
	"'/etc/passwd'",
];

function isAllowedGitGrepOption(word: string) {
	return (
		GIT_GREP_NO_VALUE.includes(word) ||
		GIT_GREP_VALUE.includes(word) ||
		isAllowedBundle(word)
	);
}

function isAllowedBundle(word: string) {
	const letters = word.slice(1).split('');
	const noValue = GIT_GREP_NO_VALUE.filter((option) => option.length === 2).map(
		(option) => option[1],
	);
	const value = GIT_GREP_VALUE.filter((option) => option.length === 2).map(
		(option) => option[1],
	);
	return (
		/^-[A-Za-z]{2,}$/.test(word) &&
		letters.slice(0, -1).every((letter) => noValue.includes(letter)) &&
		[...noValue, ...value].includes(letters[letters.length - 1])
	);
}
