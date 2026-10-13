import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import parseCheckerArgs from '../checker-args.mjs';

describe('parseCheckerArgs', () => {
	it('gives back, in order, every argument after the first --', () => {
		fc.assert(
			fc.property(
				fc.array(fc.string(), { minLength: 1, maxLength: 6 }),
				(paths) => {
					expect(parseCheckerArgs(['--', ...paths]).paths).toEqual(paths);
				},
			),
		);
	});

	it('gives back every argument after the first --, a later --, --packet or empty one included', () => {
		fc.assert(
			fc.property(
				fc.array(fc.oneof(fc.string(), fc.constantFrom('--', '--packet', '')), {
					minLength: 1,
					maxLength: 6,
				}),
				(paths) => {
					expect(parseCheckerArgs(['--', ...paths]).paths).toEqual(paths);
				},
			),
		);
	});

	it('throws on any argument before -- but --packet', () => {
		fc.assert(
			fc.property(
				fc
					.string()
					.filter((argument) => argument !== '--packet' && argument !== '--'),
				(argument) => {
					expect(() => parseCheckerArgs([argument])).toThrow(Error);
				},
			),
		);
	});

	it('throws on arguments before -- that are not none or one --packet', () => {
		fc.assert(
			fc.property(
				fc
					.array(
						fc.oneof(
							fc.constant('--packet'),
							fc.string().filter((argument) => argument !== '--'),
						),
						{ minLength: 1, maxLength: 3 },
					)
					.filter((flags) => flags.length > 1 || flags[0] !== '--packet'),
				(flags) => {
					expect(() => parseCheckerArgs(flags)).toThrow(Error);
				},
			),
		);
	});
});
