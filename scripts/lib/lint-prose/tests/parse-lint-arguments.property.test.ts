import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import parseLintArguments from '../parse-lint-arguments.mjs';

const MD_PATH = fc
	.stringMatching(/^[a-z0-9/_-]{1,20}$/)
	.map((stem) => `${stem}.md`);

describe('parseLintArguments', () => {
	it('every .md path after -- comes back in order, base HEAD', () => {
		fc.assert(
			fc.property(
				fc.array(MD_PATH, { minLength: 1, maxLength: 6 }),
				(paths) => {
					expect(parseLintArguments(['--', ...paths])).toEqual({
						base: 'HEAD',
						paths,
					});
				},
			),
		);
	});

	it('a base not starting with - is given back as written', () => {
		fc.assert(
			fc.property(
				fc.stringMatching(/^[A-Za-z0-9^~./]{1,20}$/),
				MD_PATH,
				(base, file) => {
					expect(parseLintArguments(['--base', base, '--', file])).toEqual({
						base,
						paths: [file],
					});
				},
			),
		);
	});

	it('a result is a refusal or a non-empty list of .md paths, never both', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.oneof(fc.string(), MD_PATH, fc.constantFrom('--', '--base')),
					{ maxLength: 6 },
				),
				(args) => {
					const result = parseLintArguments(args);
					if ('refusal' in result) {
						expect(result.refusal.length).toBeGreaterThan(0);
					} else {
						expect(result.paths.length).toBeGreaterThan(0);
						expect(result.paths.every((p) => p.endsWith('.md'))).toBe(true);
					}
				},
			),
		);
	});
});
