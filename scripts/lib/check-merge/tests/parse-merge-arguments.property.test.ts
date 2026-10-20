import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import parseMergeArguments from '../parse-merge-arguments.mjs';

describe.skip('parseMergeArguments', () => {
	it('accepts any one argument not starting with -, as given', () => {
		fc.assert(
			fc.property(fc.string(), (argument) => {
				fc.pre(!argument.startsWith('-'));
				expect(parseMergeArguments([argument])).toEqual({
					ok: true,
					invocation: { base: argument },
				});
			}),
		);
	});

	it('refuses any one argument starting with -', () => {
		fc.assert(
			fc.property(fc.string(), (rest) => {
				expect(parseMergeArguments([`-${rest}`])).toMatchObject({
					ok: false,
					refusal: { kind: 'invocation' },
				});
			}),
		);
	});

	it('refuses any number of arguments but one', () => {
		fc.assert(
			fc.property(fc.array(fc.string(), { maxLength: 6 }), (args) => {
				fc.pre(args.length !== 1);
				expect(parseMergeArguments(args)).toMatchObject({
					ok: false,
					refusal: { kind: 'invocation' },
				});
			}),
		);
	});

	it('leaves its argument unchanged', () => {
		fc.assert(
			fc.property(fc.array(fc.string(), { maxLength: 4 }), (args) => {
				const before = [...args];
				parseMergeArguments(args);
				expect(args).toEqual(before);
			}),
		);
	});
});
