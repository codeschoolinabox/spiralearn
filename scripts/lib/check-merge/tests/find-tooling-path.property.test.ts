import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import findToolingPath from '../find-tooling-path.mjs';

const ROOTS = [
	'scripts',
	'.claude',
	'eslint-rules',
	'.github',
	'.husky',
	'vitest-stubs',
	'patches',
];

function segmentArbitrary() {
	return fc
		.string({ minLength: 1, maxLength: 8 })
		.filter((segment) => !segment.includes('/'));
}

// A first segment that is no root in any case: any segment, or a root with a
// suffix (`scripts-old`), filtered against every root ignoring case.
function contentFirstSegmentArbitrary() {
	return fc
		.oneof(
			segmentArbitrary(),
			fc
				.tuple(fc.constantFrom(...ROOTS), segmentArbitrary())
				.map(([root, suffix]) => `${root}${suffix}`),
		)
		.filter((segment) => !ROOTS.includes(segment.toLowerCase()));
}

// A path in a folder that is no root: never a tooling path, whatever follows.
function contentPathArbitrary() {
	return fc
		.tuple(
			contentFirstSegmentArbitrary(),
			fc.array(segmentArbitrary(), { minLength: 1, maxLength: 3 }),
		)
		.map(([first, segments]) => [first, ...segments].join('/'));
}

function toolingPathArbitrary() {
	return fc.oneof(
		segmentArbitrary(),
		fc
			.tuple(
				fc.mixedCase(fc.constantFrom(...ROOTS)),
				fc.array(segmentArbitrary(), { minLength: 1, maxLength: 3 }),
			)
			.map(([root, segments]) => [root, ...segments].join('/')),
	);
}

describe.skip('findToolingPath, properties', () => {
	it('content paths alone → null', () => {
		fc.assert(
			fc.property(fc.array(contentPathArbitrary()), (paths) => {
				expect(findToolingPath(paths)).toBe(null);
			}),
		);
	});

	it('one tooling path among content paths → that path', () => {
		fc.assert(
			fc.property(
				fc.array(contentPathArbitrary()),
				toolingPathArbitrary(),
				fc.nat(),
				(paths, tooling, index) => {
					const at = index % (paths.length + 1);
					const changed = [...paths.slice(0, at), tooling, ...paths.slice(at)];
					expect(findToolingPath(changed)).toBe(tooling);
				},
			),
		);
	});

	it('the result is null or an element of the input', () => {
		fc.assert(
			fc.property(
				fc.array(fc.oneof(contentPathArbitrary(), toolingPathArbitrary())),
				(paths) => {
					const result = findToolingPath(paths);
					expect(result === null || paths.includes(result)).toBe(true);
				},
			),
		);
	});
});
