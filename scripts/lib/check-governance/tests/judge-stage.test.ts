import { describe, expect, it } from 'vitest';
import judgeStage from '../judge-stage.mjs';

const REFUSED = expect.any(String);

describe('judgeStage', () => {
	describe('zero', () => {
		it.skip('a stage of no words is refused at the first position', () => {
			expect(judgeStage([], 'first')).toEqual(REFUSED);
		});

		it.skip('a stage of no words is refused at a later position', () => {
			expect(judgeStage([], 'later')).toEqual(REFUSED);
		});
	});

	describe('one', () => {
		it.skip('a git grep with one option and a pattern is allowed first', () => {
			expect(judgeStage(['git', 'grep', '-c', 'x'], 'first')).toBeNull();
		});

		it.skip('a bare git ls-files is allowed first', () => {
			expect(judgeStage(['git', 'ls-files'], 'first')).toBeNull();
		});

		it.skip('a wc -l is allowed later', () => {
			expect(judgeStage(['wc', '-l'], 'later')).toBeNull();
		});
	});

	describe('many — every listed option', () => {
		it.skip.each([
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
		])('git grep %s is allowed', (option) => {
			expect(judgeStage(['git', 'grep', option, 'x'], 'first')).toBeNull();
		});

		it.skip.each([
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
		])('git grep %s with its value is allowed', (option) => {
			expect(judgeStage(['git', 'grep', option, '2', 'x'], 'first')).toBeNull();
		});

		it.skip.each([
			'-c',
			'--cached',
			'-d',
			'--deleted',
			'-o',
			'--others',
			'-i',
			'--ignored',
			'-s',
			'--stage',
			'-u',
			'--unmerged',
			'-k',
			'--killed',
			'-t',
			'-v',
			'-z',
			'--directory',
			'--no-empty-directory',
			'--exclude-standard',
			'--full-name',
			'--error-unmatch',
			'--eol',
			'--deduplicate',
		])('git ls-files %s is allowed', (option) => {
			expect(judgeStage(['git', 'ls-files', option], 'first')).toBeNull();
		});

		it.skip.each(['-x', '--exclude'])(
			'git ls-files %s with its value is allowed',
			(option) => {
				expect(
					judgeStage(['git', 'ls-files', option, '*.tmp'], 'first'),
				).toBeNull();
			},
		);

		it.skip.each([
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
			'-w',
			'--word-regexp',
			'-x',
			'--line-regexp',
			'-v',
			'--invert-match',
			'-h',
			'--no-filename',
			'-H',
			'--with-filename',
			'-E',
			'--extended-regexp',
			'-F',
			'--fixed-strings',
			'-G',
			'--basic-regexp',
			'-o',
			'--only-matching',
			'-q',
			'--quiet',
			'-s',
			'--no-messages',
			'-I',
		])('a later grep %s with its pattern is allowed', (option) => {
			expect(judgeStage(['grep', option, 'x'], 'later')).toBeNull();
		});

		it.skip.each([
			['wc -l', ['wc', '-l']],
			['wc -w', ['wc', '-w']],
			['wc -c', ['wc', '-c']],
			['wc -lw', ['wc', '-lw']],
			['sort', ['sort']],
			['sort -rn', ['sort', '-rn']],
			['sort -u', ['sort', '-u']],
			['sort -t : -k 2', ['sort', '-t', ':', '-k', '2']],
			['uniq -c', ['uniq', '-c']],
			['uniq -d', ['uniq', '-d']],
			['uniq -u', ['uniq', '-u']],
			['head -n 5', ['head', '-n', '5']],
			['head -3', ['head', '-3']],
			['tail -n 5', ['tail', '-n', '5']],
			['tail -3', ['tail', '-3']],
		])('a later %s is allowed', (_text, argv) => {
			expect(judgeStage(argv, 'later')).toBeNull();
		});
	});

	describe('boundaries — options read left to right', () => {
		it.skip('a value option takes a word opening with a dash as its value', () => {
			expect(judgeStage(['git', 'grep', '-e', '-O'], 'first')).toBeNull();
		});

		it.skip('a value letter may close a bundle, its value the next word', () => {
			expect(judgeStage(['git', 'grep', '-ie', 'x'], 'first')).toBeNull();
		});

		it.skip('a -- that is no value ends the options, so a dash word after it is an operand', () => {
			expect(
				judgeStage(['git', 'grep', '-e', 'x', '--', '-O'], 'first'),
			).toBeNull();
		});

		it.skip('a -- taken as -e’s value ends nothing, so the next dash word is read as an option', () => {
			expect(
				judgeStage(['git', 'grep', '-e', '--', '-Oecho'], 'first'),
			).toEqual(REFUSED);
		});

		it.skip('a -- taken as the value of a bundle’s last letter ends nothing', () => {
			expect(
				judgeStage(['git', 'grep', '-ie', '--', '-O', 'x'], 'first'),
			).toEqual(REFUSED);
		});

		it.skip('a -- taken as ls-files’ -x value ends nothing', () => {
			expect(
				judgeStage(['git', 'ls-files', '-x', '--', '-m'], 'first'),
			).toEqual(REFUSED);
		});

		it.skip('an option after an operand is still judged', () => {
			expect(judgeStage(['git', 'grep', 'x', '-O'], 'first')).toEqual(REFUSED);
		});

		it.skip('a value option with no word after it is refused', () => {
			expect(judgeStage(['git', 'grep', '-e'], 'first')).toEqual(REFUSED);
		});

		it.skip('an attached short value is refused', () => {
			expect(judgeStage(['git', 'grep', '-m5', 'x'], 'first')).toEqual(REFUSED);
		});

		it.skip('an attached long value is refused', () => {
			expect(
				judgeStage(['git', 'grep', '--max-count=1', 'x'], 'first'),
			).toEqual(REFUSED);
		});

		it.skip('an abbreviated long option is refused', () => {
			expect(judgeStage(['git', 'grep', '--cou', 'x'], 'first')).toEqual(
				REFUSED,
			);
		});

		it.skip('a value letter in the middle of a bundle is refused', () => {
			expect(judgeStage(['git', 'grep', '-ein', 'x'], 'first')).toEqual(
				REFUSED,
			);
		});
	});

	describe('boundaries — operands', () => {
		it.skip('git grep operands are not judged, an absolute pathspec included', () => {
			expect(
				judgeStage(['git', 'grep', '-n', 'x', '--', '/etc/passwd'], 'first'),
			).toBeNull();
		});

		it.skip('a later grep with -e and no operand is allowed', () => {
			expect(judgeStage(['grep', '-c', '-e', 'x'], 'later')).toBeNull();
		});

		it.skip.each([
			['grep -ce x', ['grep', '-ce', 'x']],
			['grep --regexp x', ['grep', '--regexp', 'x']],
		])(
			'a later %s, its pattern an option value and no operand, is allowed',
			(_text, argv) => {
				expect(judgeStage(argv, 'later')).toBeNull();
			},
		);

		it.skip('a later grep whose pattern follows -- is allowed', () => {
			expect(judgeStage(['grep', '--', '-x'], 'later')).toBeNull();
		});

		it.skip.each([
			['grep x README.md', ['grep', 'x', 'README.md']],
			['grep -e x y', ['grep', '-e', 'x', 'y']],
			['grep -ne x /etc/passwd', ['grep', '-ne', 'x', '/etc/passwd']],
			['grep --regexp x /etc/passwd', ['grep', '--regexp', 'x', '/etc/passwd']],
			['grep /etc/passwd -e x', ['grep', '/etc/passwd', '-e', 'x']],
			['grep -c', ['grep', '-c']],
			['grep -r x', ['grep', '-r', 'x']],
			['grep -R x', ['grep', '-R', 'x']],
			['grep --recursive x', ['grep', '--recursive', 'x']],
			['grep -f x', ['grep', '-f', 'x']],
			['sort -o out', ['sort', '-o', 'out']],
			['sort a', ['sort', 'a']],
			['sort -t ::', ['sort', '-t', '::']],
			['sort -k a', ['sort', '-k', 'a']],
			['uniq a b', ['uniq', 'a', 'b']],
			['head file', ['head', 'file']],
			['head -n +5', ['head', '-n', '+5']],
			['tail -c 5', ['tail', '-c', '5']],
			['wc file', ['wc', 'file']],
		])('a later %s is refused', (_text, argv) => {
			expect(judgeStage(argv, 'later')).toEqual(REFUSED);
		});
	});

	describe('interfaces — commands by position', () => {
		it.skip.each([
			['plain grep', ['grep', '-c', 'x', 'README.md']],
			['git log', ['git', 'log', '-S', 'x']],
			['git show', ['git', 'show', 'HEAD']],
			['a git -c before grep', ['git', '-c', 'core.pager=x', 'grep', 'y']],
			['a git -C before grep', ['git', '-C', '..', 'grep', 'x']],
			['a git --no-pager before grep', ['git', '--no-pager', 'grep', 'x']],
			[
				'a git -c before ls-files',
				['git', '-c', 'core.fsmonitor=x', 'ls-files'],
			],
			['sort', ['sort', '-rn']],
			['wc', ['wc', '-l']],
			['node', ['node', '-e', '1']],
			['npx', ['npx', 'prettier', '--check', 'x']],
		])('%s first is refused', (_name, argv) => {
			expect(judgeStage(argv, 'first')).toEqual(REFUSED);
		});

		it.skip.each([
			['git grep', ['git', 'grep', 'x']],
			['git ls-files', ['git', 'ls-files']],
			['sh', ['sh']],
			['env', ['env']],
			['cat', ['cat']],
		])('%s later is refused', (_name, argv) => {
			expect(judgeStage(argv, 'later')).toEqual(REFUSED);
		});

		it.skip.each([
			['an abbreviated pager option', ['git', 'grep', '--open=echo', 'x']],
			[
				'the pager option abbreviated, no value',
				['git', 'grep', '--open', 'x'],
			],
			[
				'a pager letter bundled after a no-value one',
				['git', 'grep', '-iOecho', 'x'],
			],
			['the pager letter alone', ['git', 'grep', '-O', 'x']],
			[
				'the pager option in full',
				['git', 'grep', '--open-files-in-pager=x', 'y'],
			],
			['an external grep', ['git', 'grep', '--ext-grep', 'x']],
			['a text filter', ['git', 'grep', '--textconv', 'x']],
			['a search outside the index', ['git', 'grep', '--no-index', 'x']],
			['a pattern file', ['git', 'grep', '-f', '/etc/passwd', 'x']],
			['ls-files through a clean filter', ['git', 'ls-files', '-m']],
			['ls-files modified, long', ['git', 'ls-files', '--modified']],
		])('%s is refused', (_name, argv) => {
			expect(judgeStage(argv, 'first')).toEqual(REFUSED);
		});
	});

	describe('exceptions — the reason names what refused it', () => {
		it.skip('names a first-stage plain grep’s reason', () => {
			expect(judgeStage(['grep', 'x', 'README.md'], 'first')).toContain(
				'a plain grep reads untracked and ignored files',
			);
		});

		it.skip('names the refused option', () => {
			expect(judgeStage(['git', 'grep', '-O', 'x'], 'first')).toContain('-O');
		});

		it.skip('names the refused command', () => {
			expect(judgeStage(['sh'], 'later')).toContain('sh');
		});

		it.skip('names the refused operand of a later grep', () => {
			expect(judgeStage(['grep', 'x', 'README.md'], 'later')).toContain(
				'README.md',
			);
		});
	});
});
