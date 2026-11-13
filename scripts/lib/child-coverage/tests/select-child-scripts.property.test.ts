import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import selectChildScripts from '../select-child-scripts.mjs';

function scriptArbitrary() {
	return fc.record({
		scriptId: fc.string(),
		url: fc.oneof(
			fc.string(),
			fc.webUrl(),
			fc
				.array(fc.stringMatching(/^[a-z0-9_.-]{1,8}$/), {
					minLength: 1,
					maxLength: 4,
				})
				.map((segments) => `file:///${segments.join('/')}`),
			fc.constantFrom(
				'node:fs',
				'file:///r/node_modules/d/i.js',
				'file://h/a.mjs',
			),
		),
		functions: fc.array(
			fc.record({
				functionName: fc.string(),
				ranges: fc.array(
					fc.record({
						startOffset: fc.nat(),
						endOffset: fc.nat(),
						count: fc.nat(),
					}),
				),
				isBlockCoverage: fc.boolean(),
			}),
			{ maxLength: 3 },
		),
	});
}

function dumpsArbitrary() {
	return fc.array(
		fc.record({ result: fc.array(scriptArbitrary(), { maxLength: 5 }) }),
		{
			maxLength: 4,
		},
	);
}

describe.skip('selectChildScripts', () => {
	it('every kept entry is one of the entries given', () => {
		fc.assert(
			fc.property(
				dumpsArbitrary(),
				fc.func(fc.boolean()),
				(dumps, isIncluded) => {
					const given = dumps.flatMap((dump) => dump.result);
					expect(
						selectChildScripts(dumps, isIncluded).every((kept) =>
							given.some(
								(entry) => JSON.stringify(entry) === JSON.stringify(kept),
							),
						),
					).toBe(true);
				},
			),
		);
	});

	it('every kept url starts with file:///', () => {
		fc.assert(
			fc.property(dumpsArbitrary(), (dumps) => {
				expect(
					selectChildScripts(dumps, () => true).every((kept) =>
						kept.url.startsWith('file:///'),
					),
				).toBe(true);
			}),
		);
	});

	it('selecting the kept entries again keeps them all', () => {
		fc.assert(
			fc.property(
				dumpsArbitrary(),
				fc.func(fc.boolean()),
				(dumps, isIncluded) => {
					const kept = selectChildScripts(dumps, isIncluded);
					expect(
						selectChildScripts([{ result: [...kept] }], isIncluded),
					).toEqual(kept);
				},
			),
		);
	});

	it('a run that admits everything keeps every plain file url outside node_modules', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc
						.array(fc.stringMatching(/^[a-z0-9_.-]{1,8}$/), {
							minLength: 1,
							maxLength: 4,
						})
						.map((segments) => ({
							scriptId: 'kept✓',
							url: `file:///${segments.join('/')}`,
							functions: [],
						})),
					{ maxLength: 5 },
				),
				dumpsArbitrary(),
				(plain, others) => {
					expect(
						selectChildScripts(
							[{ result: plain }, ...others],
							() => true,
						).filter((kept) => kept.scriptId === 'kept✓'),
					).toHaveLength(plain.length);
				},
			),
		);
	});

	it('a run that admits nothing keeps nothing', () => {
		fc.assert(
			fc.property(dumpsArbitrary(), (dumps) => {
				expect(selectChildScripts(dumps, () => false)).toEqual([]);
			}),
		);
	});
});
