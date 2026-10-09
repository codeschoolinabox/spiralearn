import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import judgeStage from '../judge-stage.mjs';

const REFUSED_GIT_GREP_OPTIONS = [
	'-O',
	'--open',
	'--open=echo',
	'--open-files-in-pager',
	'--open-files-in-pager=echo',
	'-iOecho',
	'-Oecho',
	'--no-index',
	'-f',
	'--textconv',
	'--ext-grep',
	'-m5',
	'--max-count=1',
	'--cou',
	'-p',
	'-W',
	'--untracked',
	'--recurse-submodules',
	'--threads',
];

const ALLOWED_GIT_GREP_PREFIXES = [
	['git', 'grep'],
	['git', 'grep', '-c'],
	['git', 'grep', '-n', '-i'],
	['git', 'grep', '-in'],
	['git', 'grep', '-e', 'y'],
	['git', 'grep', '-m', '1', '-h'],
	['git', 'grep', '-c', 'x'],
];

function wordPool() {
	return fc.constantFrom(
		'git',
		'grep',
		'ls-files',
		'log',
		'-n',
		'-c',
		'-O',
		'--',
		'-e',
		'x',
		'/etc/passwd',
		'sort',
		'wc',
		'-l',
		'head',
		'sh',
		'env',
		'uniq',
		'tail',
	);
}

describe('judgeStage — properties', () => {
	it.skip('no first stage is allowed unless it opens with git grep or git ls-files', () => {
		fc.assert(
			fc.property(fc.array(wordPool(), { maxLength: 6 }), (argv) => {
				return (
					judgeStage(argv, 'first') !== null ||
					(argv[0] === 'git' && ['grep', 'ls-files'].includes(argv[1]))
				);
			}),
		);
	});

	it.skip('no later stage is allowed unless its command is grep, wc, sort, uniq, head or tail', () => {
		fc.assert(
			fc.property(fc.array(wordPool(), { maxLength: 6 }), (argv) => {
				return (
					judgeStage(argv, 'later') !== null ||
					['grep', 'wc', 'sort', 'uniq', 'head', 'tail'].includes(argv[0])
				);
			}),
		);
	});

	it.skip('a refused option after an allowed git grep start, with no -- before it, is always refused', () => {
		fc.assert(
			fc.property(
				fc.constantFrom(...ALLOWED_GIT_GREP_PREFIXES),
				fc.constantFrom(...REFUSED_GIT_GREP_OPTIONS),
				(prefix, option) => {
					expect(judgeStage([...prefix, option], 'first')).toEqual(
						expect.any(String),
					);
				},
			),
		);
	});

	it.skip('a -- taken as -e’s value never shields a refused option after it', () => {
		fc.assert(
			fc.property(fc.constantFrom(...REFUSED_GIT_GREP_OPTIONS), (option) => {
				expect(
					judgeStage(['git', 'grep', '-e', '--', option, 'x'], 'first'),
				).toEqual(expect.any(String));
			}),
		);
	});

	it.skip('after a -- that is no value, any words are git grep operands', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.oneof(fc.string(), fc.constantFrom(...REFUSED_GIT_GREP_OPTIONS)),
					{
						maxLength: 4,
					},
				),
				(operands) => {
					expect(
						judgeStage(['git', 'grep', '-c', 'x', '--', ...operands], 'first'),
					).toBeNull();
				},
			),
		);
	});

	it.skip('a later wc, sort, uniq, head or tail given any positional word is refused', () => {
		fc.assert(
			fc.property(
				fc.constantFrom('wc', 'sort', 'uniq', 'head', 'tail'),
				fc.stringMatching(/^[a-z./][a-z0-9./]{0,8}$/),
				(command, word) => {
					expect(judgeStage([command, word], 'later')).toEqual(
						expect.any(String),
					);
				},
			),
		);
	});

	it.skip('a later grep given a second operand after its pattern is refused', () => {
		fc.assert(
			fc.property(
				fc.stringMatching(/^[a-z][a-z0-9]{0,6}$/),
				fc.stringMatching(/^[a-z./][a-z0-9./]{0,8}$/),
				(pattern, operand) => {
					expect(judgeStage(['grep', pattern, operand], 'later')).toEqual(
						expect.any(String),
					);
				},
			),
		);
	});
});
