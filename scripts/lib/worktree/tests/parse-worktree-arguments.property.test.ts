import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import parseWorktreeArguments from '../parse-worktree-arguments.mjs';

const ROOT_REFS = [
	'AUTO_MERGE',
	'BISECT_EXPECTED_REV',
	'MERGE_AUTOSTASH',
	'NOTES_MERGE_PARTIAL',
	'NOTES_MERGE_REF',
];

function isGitName(name: string) {
	const upper = name.toUpperCase();
	return (
		upper === 'HEAD' || upper.endsWith('_HEAD') || ROOT_REFS.includes(upper)
	);
}

function setName() {
	return fc.stringMatching(/^[A-Za-z0-9_][A-Za-z0-9._-]{0,15}$/);
}

function caseMixed(word: string) {
	return fc
		.array(fc.boolean(), { minLength: word.length, maxLength: word.length })
		.map((uppers) =>
			[...word]
				.map((character, index) =>
					uppers[index] ? character.toUpperCase() : character.toLowerCase(),
				)
				.join(''),
		);
}

describe.skip('parseWorktreeArguments', () => {
	it("accepts any one name of the fixed set that is not one of git's own names, as given", () => {
		fc.assert(
			fc.property(setName(), (branch) => {
				fc.pre(!isGitName(branch));
				expect(parseWorktreeArguments([branch])).toEqual({
					ok: true,
					invocation: { branch },
				});
			}),
		);
	});

	it('refuses as bad-name any one name holding a character outside the set', () => {
		fc.assert(
			fc.property(
				setName(),
				fc.oneof(
					fc.constantFrom(...'!"#$%&\'()*+,/:;<=>?@[\\]^`{|}~ '),
					fc.string({ minLength: 1, maxLength: 1, unit: 'grapheme' }),
				),
				setName(),
				(before, outside, after) => {
					fc.pre(!/^[A-Za-z0-9._-]$/.test(outside));
					expect(
						parseWorktreeArguments([`${before}${outside}${after}`]),
					).toMatchObject({ ok: false, refusal: { kind: 'bad-name' } });
				},
			),
		);
	});

	it('refuses as bad-name any one name starting with a dot or a dash', () => {
		fc.assert(
			fc.property(fc.constantFrom('.', '-'), setName(), (lead, rest) => {
				expect(parseWorktreeArguments([`${lead}${rest}`])).toMatchObject({
					ok: false,
					refusal: { kind: 'bad-name' },
				});
			}),
		);
	});

	it('refuses as bad-name any mix of case of HEAD, of a name ending in _HEAD, and of each root ref', () => {
		fc.assert(
			fc.property(
				fc.oneof(
					caseMixed('HEAD'),
					setName().chain((stem) => caseMixed(`${stem}_HEAD`)),
					fc.constantFrom(...ROOT_REFS).chain((ref) => caseMixed(ref)),
				),
				(branch) => {
					expect(parseWorktreeArguments([branch])).toMatchObject({
						ok: false,
						refusal: { kind: 'bad-name' },
					});
				},
			),
		);
	});

	it('refuses any number of arguments but one as an invocation refusal', () => {
		fc.assert(
			fc.property(fc.array(fc.string(), { maxLength: 6 }), (args) => {
				fc.pre(args.length !== 1);
				expect(parseWorktreeArguments(args)).toMatchObject({
					ok: false,
					refusal: { kind: 'invocation' },
				});
			}),
		);
	});

	it('a refused single argument is always a bad-name refusal naming it as given', () => {
		fc.assert(
			fc.property(fc.string(), (argument) => {
				const result = parseWorktreeArguments([argument]);
				fc.pre(!result.ok);
				expect(result).toMatchObject({
					refusal: {
						kind: 'bad-name',
						failure: `the argument ${argument} is not a branch name`,
					},
				});
			}),
		);
	});

	it('leaves its argument unchanged', () => {
		fc.assert(
			fc.property(fc.array(fc.string(), { maxLength: 4 }), (args) => {
				const before = [...args];
				parseWorktreeArguments(args);
				expect(args).toEqual(before);
			}),
		);
	});
});
