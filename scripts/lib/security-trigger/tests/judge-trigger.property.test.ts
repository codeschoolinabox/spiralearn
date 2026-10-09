import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import judgeTrigger from '../judge-trigger.mjs';

describe('judgeTrigger — properties', () => {
	it.skip('a file anywhere under scripts/, whatever its status, fires one path reason for scripts/**', () => {
		fc.assert(
			fc.property(
				fc
					.array(fc.stringMatching(/^[a-z0-9-]{1,12}$/), {
						minLength: 1,
						maxLength: 4,
					})
					.map((segments) => ['scripts', ...segments].join('/')),
				fc.constantFrom('added' as const, 'modified' as const),
				(path, status) => {
					expect(
						judgeTrigger({
							files: [
								{
									path,
									status,
									newMode: '100644',
									newObject: '1111111111111111111111111111111111111111',
									isBinary: false,
									addedLines: [],
								},
							],
							frontmatterSides: [],
						}).reasons,
					).toEqual([{ kind: 'path', path, line: null, detail: 'scripts/**' }]);
				},
			),
		);
	});

	it.skip('any ASCII case of a scripts/ path fires the same path reason', () => {
		fc.assert(
			fc.property(
				fc
					.tuple(
						fc.stringMatching(/^[a-z]{1,12}$/),
						fc.array(fc.boolean(), { minLength: 24, maxLength: 24 }),
					)
					.map(([name, upper]) =>
						[...`scripts/${name}.mjs`]
							.map((character, i) =>
								upper[i] ? character.toUpperCase() : character,
							)
							.join(''),
					),
				(path) => {
					expect(
						judgeTrigger({
							files: [
								{
									path,
									status: 'modified',
									newMode: '100644',
									newObject: '1111111111111111111111111111111111111111',
									isBinary: false,
									addedLines: [],
								},
							],
							frontmatterSides: [],
						}).reasons,
					).toEqual([{ kind: 'path', path, line: null, detail: 'scripts/**' }]);
				},
			),
		);
	});

	it.skip('an added src/ line holding innerHTML, whatever surrounds it, fires a sink reason at its line', () => {
		fc.assert(
			fc.property(
				fc.stringMatching(/^[a-z0-9-]{1,12}$/),
				fc.integer({ min: 1, max: 100000 }),
				fc
					.tuple(fc.string({ maxLength: 40 }), fc.string({ maxLength: 40 }))
					.map(([before, after]) => `${before}innerHTML${after}`),
				(name, line, text) => {
					expect(
						judgeTrigger({
							files: [
								{
									path: `src/${name}.ts`,
									status: 'modified',
									newMode: '100644',
									newObject: '1111111111111111111111111111111111111111',
									isBinary: false,
									addedLines: [{ line, text }],
								},
							],
							frontmatterSides: [],
						}).reasons,
					).toContainEqual({
						kind: 'sink',
						path: `src/${name}.ts`,
						line,
						detail: text,
					});
				},
			),
		);
	});

	it.skip('a text file under docs/ fires nothing, whatever its lines say', () => {
		fc.assert(
			fc.property(
				fc.stringMatching(/^[a-z0-9-]{1,12}$/),
				fc.constantFrom('added' as const, 'modified' as const),
				fc.array(
					fc.record({
						line: fc.integer({ min: 1, max: 100000 }),
						text: fc.oneof(
							fc.string(),
							fc.constantFrom(
								'el.innerHTML = s;',
								'process.env.SECRET',
								'/* v8 ignore next */',
								'eval(code)',
								"import fs from 'node:fs';",
							),
						),
					}),
					{ maxLength: 6 },
				),
				(name, status, addedLines) => {
					expect(
						judgeTrigger({
							files: [
								{
									path: `docs/${name}.md`,
									status,
									newMode: '100644',
									newObject: '1111111111111111111111111111111111111111',
									isBinary: false,
									addedLines,
								},
							],
							frontmatterSides: [],
						}).reasons,
					).toEqual([]);
				},
			),
		);
	});

	it.skip('changed files one to three levels under .claude/skills/ are the governance documents, in listing order', () => {
		fc.assert(
			fc.property(
				fc.uniqueArray(
					fc
						.tuple(
							fc.array(fc.stringMatching(/^[a-z0-9-]{1,12}$/), {
								maxLength: 2,
							}),
							fc
								.stringMatching(/^[a-z0-9-]{1,12}$/)
								.filter((name) => name !== 'skill'),
						)
						.map(([folders, name]) =>
							['.claude', 'skills', ...folders, `${name}.md`].join('/'),
						),
					{ maxLength: 6 },
				),
				(paths) => {
					expect(
						judgeTrigger({
							files: paths.map((path) => ({
								path,
								status: 'modified' as const,
								newMode: '100644',
								newObject: '1111111111111111111111111111111111111111',
								isBinary: false,
								addedLines: [],
							})),
							frontmatterSides: [],
						}).governanceDocuments,
					).toEqual(paths);
				},
			),
		);
	});
});
