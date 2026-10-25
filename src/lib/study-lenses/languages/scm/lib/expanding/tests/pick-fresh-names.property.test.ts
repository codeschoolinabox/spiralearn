import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import collectLeaves from '../collect-leaves.js';
import pickFreshNames from '../pick-fresh-names.js';

describe.skip('pickFreshNames — properties', () => {
	it('returns count names', () => {
		fc.assert(
			fc.property(
				fc.constantFrom('x', 'temp', 'loop', 'key', 'λ'),
				fc.nat({ max: 6 }),
				fc.array(fc.stringMatching(/^(x|temp|loop|key|λ)([1-9]?)$/), {
					maxLength: 8,
				}),
				fc.array(fc.stringMatching(/^(x|temp|loop|key|λ)([1-9]?)$/), {
					maxLength: 8,
				}),
				(stem, count, avoided, written) => {
					expect(
						pickFreshNames(
							stem,
							count,
							collectLeaves([
								{ kind: 'copied', sexp: avoided, from: '$.9', flag: null },
							]),
							{ kind: 'copied', sexp: written, from: '$.0', flag: null },
						),
					).toHaveLength(count);
				},
			),
		);
	});

	it('the names are pairwise distinct', () => {
		fc.assert(
			fc.property(
				fc.constantFrom('x', 'temp', 'loop'),
				fc.nat({ max: 6 }),
				fc.array(fc.stringMatching(/^(x|temp|loop)([1-9]?)$/), {
					maxLength: 8,
				}),
				(stem, count, avoided) => {
					const names = pickFreshNames(
						stem,
						count,
						collectLeaves([
							{ kind: 'copied', sexp: avoided, from: '$.9', flag: null },
						]),
						{ kind: 'copied', sexp: 'a', from: '$.0', flag: null },
					);

					expect(new Set(names).size).toBe(names.length);
				},
			),
		);
	});

	it('no name is avoided or a leaf of the form', () => {
		fc.assert(
			fc.property(
				fc.constantFrom('x', 'temp', 'loop'),
				fc.nat({ max: 6 }),
				fc.array(fc.stringMatching(/^(x|temp|loop)([1-9]?)$/), {
					maxLength: 8,
				}),
				fc.array(fc.stringMatching(/^(x|temp|loop)([1-9]?)$/), {
					maxLength: 8,
				}),
				(stem, count, avoided, written) => {
					const names = pickFreshNames(
						stem,
						count,
						collectLeaves([
							{ kind: 'copied', sexp: avoided, from: '$.9', flag: null },
						]),
						{ kind: 'copied', sexp: written, from: '$.0', flag: null },
					);

					expect(
						names.filter(
							(name) => avoided.includes(name) || written.includes(name),
						),
					).toStrictEqual([]);
				},
			),
		);
	});

	it('each name is the stem with an empty or decimal suffix', () => {
		fc.assert(
			fc.property(
				fc.constantFrom('x', 'temp', 'loop'),
				fc.nat({ max: 6 }),
				fc.array(fc.stringMatching(/^(x|temp|loop)([1-9]?)$/), {
					maxLength: 8,
				}),
				(stem, count, avoided) => {
					expect(
						pickFreshNames(
							stem,
							count,
							collectLeaves([
								{ kind: 'copied', sexp: avoided, from: '$.9', flag: null },
							]),
							{ kind: 'copied', sexp: 'a', from: '$.0', flag: null },
						).filter(
							(name) => !new RegExp(`^${stem}([1-9][0-9]*)?$`).test(name),
						),
					).toStrictEqual([]);
				},
			),
		);
	});

	it('every candidate skipped before the last name returned is avoided or written', () => {
		fc.assert(
			fc.property(
				fc.constantFrom('x', 'temp'),
				fc.integer({ min: 1, max: 5 }),
				fc.array(fc.stringMatching(/^(x|temp)([1-9]?)$/), { maxLength: 8 }),
				fc.array(fc.stringMatching(/^(x|temp)([1-9]?)$/), { maxLength: 8 }),
				(stem, count, avoided, written) => {
					const names = pickFreshNames(
						stem,
						count,
						collectLeaves([
							{ kind: 'copied', sexp: avoided, from: '$.9', flag: null },
						]),
						{ kind: 'copied', sexp: written, from: '$.0', flag: null },
					);
					const last = names.at(-1) ?? stem;
					const lastIndex = last === stem ? 0 : Number(last.slice(stem.length));
					const candidates = Array.from(
						{ length: lastIndex + 1 },
						(_, index) => (index === 0 ? stem : `${stem}${index}`),
					);

					expect(
						candidates.filter(
							(candidate) =>
								!names.includes(candidate) &&
								!avoided.includes(candidate) &&
								!written.includes(candidate),
						),
					).toStrictEqual([]);
				},
			),
		);
	});
});
