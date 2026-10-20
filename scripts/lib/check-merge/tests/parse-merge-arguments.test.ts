import { describe, expect, it } from 'vitest';
import parseMergeArguments from '../parse-merge-arguments.mjs';

describe.skip('parseMergeArguments', () => {
	describe('accepted', () => {
		it('one branch name → the base, as given', () => {
			expect(parseMergeArguments(['main'])).toEqual({
				ok: true,
				invocation: { base: 'main' },
			});
		});

		it('a name with a slash → the base, as given', () => {
			expect(parseMergeArguments(['team/x'])).toEqual({
				ok: true,
				invocation: { base: 'team/x' },
			});
		});

		it('revision syntax is kept as given, for Inspect to find no branch', () => {
			expect(parseMergeArguments(['main~1'])).toEqual({
				ok: true,
				invocation: { base: 'main~1' },
			});
		});

		it('a name a shell would run is kept as given', () => {
			expect(parseMergeArguments(["x';touch${IFS}p;'$(id)"])).toEqual({
				ok: true,
				invocation: { base: "x';touch${IFS}p;'$(id)" },
			});
		});

		it('a dash inside the name is accepted', () => {
			expect(parseMergeArguments(['feat-x'])).toEqual({
				ok: true,
				invocation: { base: 'feat-x' },
			});
		});

		it('the empty string is accepted, for Inspect to find no branch', () => {
			expect(parseMergeArguments([''])).toEqual({
				ok: true,
				invocation: { base: '' },
			});
		});
	});

	describe('refused', () => {
		it('no arguments → an invocation refusal', () => {
			expect(parseMergeArguments([])).toMatchObject({
				ok: false,
				refusal: { kind: 'invocation' },
			});
		});

		it('no arguments → failure "no base given"', () => {
			expect(parseMergeArguments([])).toMatchObject({
				refusal: { failure: 'no base given' },
			});
		});

		it('two arguments → failure counting them', () => {
			expect(parseMergeArguments(['main', 'next'])).toMatchObject({
				refusal: { failure: '2 arguments given, one expected' },
			});
		});

		it('three arguments → failure counting them', () => {
			expect(parseMergeArguments(['a', 'b', 'c'])).toMatchObject({
				refusal: { failure: '3 arguments given, one expected' },
			});
		});

		it('one option-shaped argument → failure naming it', () => {
			expect(parseMergeArguments(['--force'])).toMatchObject({
				refusal: { failure: 'the argument --force starts with -' },
			});
		});

		it('a lone dash → failure naming it', () => {
			expect(parseMergeArguments(['-'])).toMatchObject({
				refusal: { failure: 'the argument - starts with -' },
			});
		});

		it('two arguments, the first option-shaped → the count, the first rule that applies', () => {
			expect(parseMergeArguments(['-x', 'main'])).toMatchObject({
				refusal: { failure: '2 arguments given, one expected' },
			});
		});

		it.each([[[]], [['a', 'b']], [['-x']]])(
			'%j → the fix naming the accepted form',
			(args) => {
				expect(parseMergeArguments(args)).toMatchObject({
					refusal: {
						fix: "give one argument, the base's branch name: `npm run check:merge -- <base>`",
					},
				});
			},
		);
	});
});
