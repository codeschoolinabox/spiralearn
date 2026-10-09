import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import parseCommand from '../parse-command.mjs';

const RUNNABLE = [
	'git grep -c x',
	"git grep -n -e 'a|b' -- '*.md'",
	'git grep -c x | wc -l',
	'git ls-files --others --exclude-standard',
	'git grep -n x -- scripts',
	'env -i LC_ALL=C PATH=/usr/bin:/bin git grep -c x',
	'git ls-files | grep x',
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
	it.skip('no stages result ever opens with a command but git', () => {
		fc.assert(
			fc.property(tokenSoup(), (text) => {
				const parsed = parseCommand(text);
				return !('stages' in parsed) || parsed.stages[0][0] === 'git';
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

	it.skip('a stage-1 command outside git is never run', () => {
		fc.assert(
			fc.property(
				fc
					.stringMatching(/^[a-z][a-z0-9-]{0,8}$/)
					.filter((command) => !['git', 'env'].includes(command)),
				(command) => {
					expect(parseCommand(`${command} -c x`)).toEqual({
						notRun: expect.any(String),
					});
				},
			),
		);
	});
});
