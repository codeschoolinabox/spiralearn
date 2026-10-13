import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import parseCheckerArgs from '../checker-args.mjs';

describe('parseCheckerArgs', () => {
	it.skip('gives back, in order, every argument after the first --', () => {
		fc.assert(
			fc.property(
				fc.array(fc.string(), { minLength: 1, maxLength: 6 }),
				(paths) => {
					expect(parseCheckerArgs(['--', ...paths]).paths).toEqual(paths);
				},
			),
		);
	});

	it.skip('throws on any argument before -- but --packet', () => {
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
});
