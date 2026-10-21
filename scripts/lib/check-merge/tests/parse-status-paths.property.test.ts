import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import parseStatusPaths from '../parse-status-paths.mjs';

function pathArbitrary() {
	return fc
		.string({ minLength: 1, maxLength: 12 })
		.filter((path) => !path.includes('\0'));
}

function binaryPathArbitrary() {
	return fc
		.string({ unit: 'binary', minLength: 1, maxLength: 12 })
		.filter((path) => !path.includes('\0'));
}

function mixedRecordArbitrary() {
	return fc.oneof(
		fc
			.tuple(plainStatusArbitrary(), binaryPathArbitrary())
			.map(([status, path]) => ({
				text: `${status} ${path}\0`,
				paths: [path],
			})),
		fc
			.tuple(
				fc.constantFrom('R ', ' R', 'RM', 'C ', ' C'),
				binaryPathArbitrary(),
				binaryPathArbitrary(),
			)
			.map(([status, path, source]) => ({
				text: `${status} ${path}\0${source}\0`,
				paths: [path, source],
			})),
	);
}

function plainStatusArbitrary() {
	return fc.constantFrom(' M', 'M ', 'MM', 'A ', 'AM', ' D', 'D ', '??', 'UU');
}

describe('parseStatusPaths', () => {
	it('gives back the path of every plain record, in order', () => {
		fc.assert(
			fc.property(
				fc.array(fc.tuple(plainStatusArbitrary(), pathArbitrary()), {
					maxLength: 6,
				}),
				(records) => {
					expect(
						parseStatusPaths(
							records.map(([status, path]) => `${status} ${path}\0`).join(''),
						),
					).toEqual(records.map(([, path]) => path));
				},
			),
		);
	});

	it('gives back a rename record as its path then its source', () => {
		fc.assert(
			fc.property(
				fc.constantFrom('R ', ' R', 'RM', 'C ', ' C'),
				pathArbitrary(),
				pathArbitrary(),
				(status, path, source) => {
					expect(parseStatusPaths(`${status} ${path}\0${source}\0`)).toEqual([
						path,
						source,
					]);
				},
			),
		);
	});

	it('gives back every path of mixed plain and rename records, binary paths included, in order', () => {
		fc.assert(
			fc.property(
				fc.array(mixedRecordArbitrary(), { maxLength: 8 }),
				(records) => {
					expect(
						parseStatusPaths(records.map(({ text }) => text).join('')),
					).toEqual(records.flatMap(({ paths }) => paths));
				},
			),
			{ numRuns: 400 },
		);
	});

	it('throws an Error on any output that does not end with a NUL', () => {
		fc.assert(
			fc.property(fc.string({ minLength: 1 }), (output) => {
				fc.pre(!output.endsWith('\0'));
				expect(() => parseStatusPaths(output)).toThrow(Error);
			}),
		);
	});
});
