import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import toImportEdge from '../to-import-edge.mjs';

const ROOT = '/repo/src/lib/study-lenses';

describe('toImportEdge — properties', () => {
	it.skip("a sibling specifier lands in the importer's own folder", () => {
		const segment = fc.stringMatching(/^[a-z][a-z0-9-]{0,8}$/);
		fc.assert(
			fc.property(
				fc.array(segment, { minLength: 1, maxLength: 5 }),
				segment,
				(folders, name) => {
					expect(
						toImportEdge(
							`${ROOT}/${folders.join('/')}/index.ts`,
							`./${name}.js`,
							ROOT,
						)?.target,
					).toBe(`${folders.join('/')}/${name}.js`);
				},
			),
		);
	});

	it.skip('a located target never leaves the package', () => {
		const segment = fc.stringMatching(/^[a-z][a-z0-9-]{0,8}$/);
		fc.assert(
			fc.property(
				fc.array(segment, { minLength: 1, maxLength: 5 }),
				fc.array(fc.constantFrom('..', '.', 'a', 'lib'), {
					minLength: 1,
					maxLength: 8,
				}),
				(folders, steps) => {
					expect(
						toImportEdge(
							`${ROOT}/${folders.join('/')}/index.ts`,
							`./${steps.join('/')}/x.js`,
							ROOT,
						)?.target.split('/')[0] ?? 'outside',
					).not.toBe('..');
				},
			),
		);
	});

	it.skip('a specifier that does not start ./ or ../ gives no edge', () => {
		fc.assert(
			fc.property(
				fc
					.string()
					.filter(
						(specifier) =>
							!specifier.startsWith('./') && !specifier.startsWith('../'),
					),
				(specifier) => {
					expect(
						toImportEdge(
							`${ROOT}/evaluators/minimal/index.ts`,
							specifier,
							ROOT,
						),
					).toBeNull();
				},
			),
		);
	});
});
