import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import judgeImport from '../judge-import.mjs';

const NO_EXCEPTIONS = { regions: [], libExceptions: {}, listedEdges: [] };

describe('judgeImport — properties', () => {
	it.skip("a file in the importer's own folder is allowed, from any root", () => {
		const folder = fc
			.stringMatching(/^[a-z][a-z0-9-]{0,8}$/)
			.filter((name) => name !== 'lib' && name !== 'components');
		fc.assert(
			fc.property(
				fc.constantFrom(
					'evaluators',
					'embodiments',
					'languages',
					'lenses',
					'orchestrate',
				),
				fc.array(folder, { maxLength: 4 }),
				folder,
				(root, folders, name) => {
					expect(
						judgeImport(
							{
								importer: [root, ...folders, 'index.ts'].join('/'),
								target: [root, ...folders, `${name}.js`].join('/'),
							},
							NO_EXCEPTIONS,
						),
					).toEqual({ allowed: true });
				},
			),
		);
	});

	it.skip('any evaluator imports any evaluator, at any depth, by a path with no shelf', () => {
		const folder = fc
			.stringMatching(/^[a-z][a-z0-9-]{0,8}$/)
			.filter((name) => name !== 'lib' && name !== 'components');
		fc.assert(
			fc.property(
				fc.array(folder, { minLength: 1, maxLength: 4 }),
				fc.array(folder, { minLength: 1, maxLength: 4 }),
				(from, to) => {
					expect(
						judgeImport(
							{
								importer: `evaluators/${from.join('/')}/index.ts`,
								target: `evaluators/${to.join('/')}/index.js`,
							},
							NO_EXCEPTIONS,
						),
					).toEqual({ allowed: true });
				},
			),
		);
	});

	it.skip('any embodiment imports any embodiment or evaluator, by a path with no shelf', () => {
		const folder = fc
			.stringMatching(/^[a-z][a-z0-9-]{0,8}$/)
			.filter((name) => name !== 'lib' && name !== 'components');
		fc.assert(
			fc.property(
				fc.array(folder, { minLength: 1, maxLength: 4 }),
				fc.constantFrom('embodiments', 'evaluators'),
				fc.array(folder, { minLength: 1, maxLength: 4 }),
				(from, axis, to) => {
					expect(
						judgeImport(
							{
								importer: `embodiments/${from.join('/')}/index.ts`,
								target: `${axis}/${to.join('/')}/index.js`,
							},
							NO_EXCEPTIONS,
						),
					).toEqual({ allowed: true });
				},
			),
		);
	});

	it.skip('an importer off the axes and off languages/ is never refused for an axis', () => {
		const folder = fc.stringMatching(/^[a-z][a-z0-9-]{0,8}$/);
		fc.assert(
			fc.property(
				fc.constantFrom(
					'lenses',
					'orchestrate',
					'contracts',
					'lib',
					'components',
				),
				fc.array(folder, { minLength: 1, maxLength: 4 }),
				fc.array(folder, { minLength: 1, maxLength: 5 }),
				(root, from, to) => {
					expect(
						judgeImport(
							{
								importer: `${root}/${from.join('/')}/index.ts`,
								target: `${to.join('/')}/index.js`,
							},
							NO_EXCEPTIONS,
						),
					).not.toMatchObject({ reason: 'axis' });
				},
			),
		);
	});
});
