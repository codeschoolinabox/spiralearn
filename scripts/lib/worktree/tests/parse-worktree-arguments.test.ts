import { describe, expect, it } from 'vitest';
import parseWorktreeArguments from '../parse-worktree-arguments.mjs';

const FIX =
	"give one argument, a branch name: letters, digits, `.`, `_` or `-`, not starting with `.` or `-`, and not one of git's own names such as `HEAD` or `FETCH_HEAD`: `npm run worktree:make -- <branch>` or `npm run worktree:remove -- <branch>`";

describe.skip('parseWorktreeArguments', () => {
	describe('zero', () => {
		it('no arguments → an invocation refusal, no branch name given', () => {
			expect(parseWorktreeArguments([])).toEqual({
				ok: false,
				refusal: {
					kind: 'invocation',
					failure: 'no branch name given',
					fix: FIX,
				},
			});
		});

		it('one empty argument → a bad-name refusal naming it', () => {
			expect(parseWorktreeArguments([''])).toEqual({
				ok: false,
				refusal: {
					kind: 'bad-name',
					failure: 'the argument  is not a branch name',
					fix: FIX,
				},
			});
		});
	});

	describe('one', () => {
		it('one plain name → the branch, as given', () => {
			expect(parseWorktreeArguments(['spike'])).toEqual({
				ok: true,
				invocation: { branch: 'spike' },
			});
		});

		it('one name of a single letter → the branch', () => {
			expect(parseWorktreeArguments(['x'])).toEqual({
				ok: true,
				invocation: { branch: 'x' },
			});
		});

		it('one name of a single digit → the branch', () => {
			expect(parseWorktreeArguments(['9'])).toEqual({
				ok: true,
				invocation: { branch: '9' },
			});
		});

		it('one name starting with an underscore → the branch', () => {
			expect(parseWorktreeArguments(['_x'])).toEqual({
				ok: true,
				invocation: { branch: '_x' },
			});
		});
	});

	describe('many', () => {
		it('two arguments → an invocation refusal with their count', () => {
			expect(parseWorktreeArguments(['a', 'b'])).toEqual({
				ok: false,
				refusal: {
					kind: 'invocation',
					failure: '2 arguments given, one expected',
					fix: FIX,
				},
			});
		});

		it('twelve arguments → the count in decimal', () => {
			expect(
				parseWorktreeArguments(Array.from({ length: 12 }, () => 'a')),
			).toMatchObject({
				refusal: { failure: '12 arguments given, one expected' },
			});
		});

		it('two arguments, both bad names → still an invocation refusal', () => {
			expect(parseWorktreeArguments(['-x', 'HEAD'])).toMatchObject({
				ok: false,
				refusal: { kind: 'invocation' },
			});
		});

		it('every character of the set in one name → the branch, as given', () => {
			expect(parseWorktreeArguments(['AZaz09._-mixed.Name_9-x'])).toEqual({
				ok: true,
				invocation: { branch: 'AZaz09._-mixed.Name_9-x' },
			});
		});
	});

	describe('boundaries — the fixed set', () => {
		it.each([
			['a name with a dot inside', 'a.b'],
			['a name ending in a dash', 'x-'],
			['a name ending in a dot, for git to judge', 'x.'],
			['a name holding .., for git to judge', 'a..b'],
			['a name ending in .lock, for git to judge', 'x.lock'],
			['a name starting with a digit', '9x'],
			['a name in capitals only', 'WIP'],
			['a name ending in HEADS', 'HEADS'],
			['a name with HEAD inside, not at its end', 'X_HEADX'],
			['a name ending in HEAD without an underscore', 'AHEAD'],
			['a name ending in _HEAD_', 'X_HEAD_'],
			['a root ref with a suffix', 'AUTO_MERGE2'],
		])('%s → accepted', (_name, branch) => {
			expect(parseWorktreeArguments([branch])).toEqual({
				ok: true,
				invocation: { branch },
			});
		});

		it.each([
			['a leading dot', '.x'],
			['a leading dash', '-x'],
			['a dash alone', '-'],
			['a dot alone', '.'],
			['a slash', 'x/y'],
			['an at sign', '@'],
			['an at sign inside', 'a@b'],
			['a long s, which upper-cases to S', String.fromCodePoint(0x17f)],
			['a Kelvin sign, which folds to k', `x${String.fromCodePoint(0x212a)}`],
			['a dotless i', String.fromCodePoint(0x131)],
			['a space', 'a b'],
			['a trailing newline', 'x\n'],
			['a NUL character', 'x\u0000'],
			['an accented letter', 'é'],
			['a fullwidth letter', 'ｘ'],
			['a quote', "x'y"],
			['a shell substitution', '$(id)'],
			['a tilde', 'x~1'],
			['a colon', 'x:y'],
		])('%s → a bad-name refusal', (_name, branch) => {
			expect(parseWorktreeArguments([branch])).toEqual({
				ok: false,
				refusal: {
					kind: 'bad-name',
					failure: `the argument ${branch} is not a branch name`,
					fix: FIX,
				},
			});
		});
	});

	describe("boundaries — git's own names, in any case", () => {
		it.each([
			['HEAD'],
			['head'],
			['Head'],
			['FETCH_HEAD'],
			['fetch_head'],
			['Fetch_Head'],
			['ORIG_HEAD'],
			['MERGE_HEAD'],
			['CHERRY_PICK_HEAD'],
			['x_head'],
			['_HEAD'],
			['_head'],
			['AUTO_MERGE'],
			['auto_merge'],
			['BISECT_EXPECTED_REV'],
			['bisect_expected_rev'],
			['MERGE_AUTOSTASH'],
			['Merge_Autostash'],
			['NOTES_MERGE_PARTIAL'],
			['notes_merge_partial'],
			['NOTES_MERGE_REF'],
			['notes_merge_ref'],
		])('%s → a bad-name refusal', (branch) => {
			expect(parseWorktreeArguments([branch])).toEqual({
				ok: false,
				refusal: {
					kind: 'bad-name',
					failure: `the argument ${branch} is not a branch name`,
					fix: FIX,
				},
			});
		});

		it.each([
			['a root ref with a leading letter', 'XAUTO_MERGE'],
			['a root ref with a dot added', 'NOTES_MERGE_REF.x'],
			['a name ending in -HEAD, not _HEAD', 'x-HEAD'],
			['a name ending in .HEAD, not _HEAD', 'x.HEAD'],
		])('%s → accepted', (_name, branch) => {
			expect(parseWorktreeArguments([branch])).toEqual({
				ok: true,
				invocation: { branch },
			});
		});
	});

	describe('interfaces', () => {
		it('the refusal names the argument exactly as given, unescaped', () => {
			expect(parseWorktreeArguments(['a\tb'])).toMatchObject({
				refusal: { failure: 'the argument a\tb is not a branch name' },
			});
		});

		it('an invocation refusal carries the same fix as a bad-name one', () => {
			expect(parseWorktreeArguments(['a', 'b'])).toMatchObject({
				refusal: { fix: FIX },
			});
		});

		it('leaves its argument array unchanged', () => {
			const args = ['spike'];
			parseWorktreeArguments(args);
			expect(args).toEqual(['spike']);
		});
	});

	describe('simple scenarios', () => {
		it('the name an agent would choose → the branch', () => {
			expect(parseWorktreeArguments(['s10p-u5.wave_1'])).toEqual({
				ok: true,
				invocation: { branch: 's10p-u5.wave_1' },
			});
		});
	});
});
