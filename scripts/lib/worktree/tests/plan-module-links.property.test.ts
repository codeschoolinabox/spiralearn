import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import planModuleLinks from '../plan-module-links.mjs';

function segment() {
	return fc.oneof(
		fc.constantFrom('.bin', '.cache', '.vite', '.package-lock.json', '.BIN'),
		fc.stringMatching(/^@?[a-z0-9][a-z0-9._-]{0,10}$/),
		fc
			.string({ minLength: 1, maxLength: 8, unit: 'grapheme' })
			.filter(
				(name) =>
					name !== '.' &&
					name !== '..' &&
					!name.includes('/') &&
					!name.includes(String.fromCodePoint(0)),
			),
	);
}

function expectedList(name: string) {
	if (name === '.bin') return 'copy';
	if (name === '.cache' || name === '.vite') return 'skip';
	return 'link';
}

describe.skip('planModuleLinks', () => {
	it('puts every entry in exactly one list, as many times as it is given', () => {
		fc.assert(
			fc.property(fc.array(segment(), { maxLength: 12 }), (entries) => {
				const plan = planModuleLinks(entries);
				expect([...plan.link, ...plan.copy, ...plan.skip].sort()).toEqual(
					[...entries].sort(),
				);
			}),
		);
	});

	it('sends each entry to the list its whole name gives', () => {
		fc.assert(
			fc.property(fc.array(segment(), { maxLength: 12 }), (entries) => {
				const plan = planModuleLinks(entries);
				expect(plan).toEqual({
					link: entries.filter((name) => expectedList(name) === 'link'),
					copy: entries.filter((name) => expectedList(name) === 'copy'),
					skip: entries.filter((name) => expectedList(name) === 'skip'),
				});
			}),
		);
	});

	it('keeps the given order within each list', () => {
		fc.assert(
			fc.property(
				fc.uniqueArray(fc.stringMatching(/^[a-z]{1,6}$/), { maxLength: 10 }),
				(names) => {
					expect(planModuleLinks(names).link).toEqual(names);
				},
			),
		);
	});

	it('throws a TypeError wherever an entry is not one path segment', () => {
		fc.assert(
			fc.property(
				fc.array(segment(), { maxLength: 5 }),
				fc.oneof(
					fc.constantFrom('', '.', '..'),
					fc
						.tuple(fc.string({ maxLength: 4 }), fc.string({ maxLength: 4 }))
						.map(([before, after]) => `${before}/${after}`),
					fc
						.tuple(fc.string({ maxLength: 4 }), fc.string({ maxLength: 4 }))
						.map(
							([before, after]) =>
								`${before}${String.fromCodePoint(0)}${after}`,
						),
				),
				fc.array(segment(), { maxLength: 5 }),
				(before, bad, after) => {
					expect(() => planModuleLinks([...before, bad, ...after])).toThrow(
						TypeError,
					);
				},
			),
		);
	});

	it('leaves its argument unchanged', () => {
		fc.assert(
			fc.property(fc.array(segment(), { maxLength: 8 }), (entries) => {
				const before = [...entries];
				planModuleLinks(entries);
				expect(entries).toEqual(before);
			}),
		);
	});
});
