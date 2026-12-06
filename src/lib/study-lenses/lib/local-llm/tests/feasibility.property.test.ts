import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import selectFeasible from '../feasibility.js';

import { fakeCaps, registeredAdapter, webllmEntry } from './fakes.js';

const WEBLLM = { webllm: registeredAdapter };

// The 'default' pick's cost ceiling, as selectFeasible's JSDoc states it.
const COST_CEILING_MB = 2304;

// On fakeCaps' 8 GB device the VRAM budget is 4096 MB: an entry up to that is
// feasible.
const FEASIBLE_MAX_MB = 4096;

// Past the 4096 MB budget, so some generated entries are infeasible and the
// pick must come from the feasible set, not the catalog.
const INFEASIBLE_MAX_MB = 8192;

// Values just around the ceiling, where its exact value decides the pick; the
// generator draws from them as often as from the whole range.
const NEAR_CEILING_MB = { min: 2049, max: 2560 } as const;

const SIZE_CLASSES = ['tiny', 'small', 'mid', 'strong'] as const;

type EntrySpec = {
	readonly id: string;
	readonly sizeClass: (typeof SIZE_CLASSES)[number];
	readonly vramRequiredMB: number;
	readonly codeSpecialized: boolean;
};

const vramUpTo = (maxVramMB: number) =>
	fc.oneof(
		fc.integer({ min: 1, max: maxVramMB }),
		fc.integer({
			min: NEAR_CEILING_MB.min,
			max: Math.min(NEAR_CEILING_MB.max, maxVramMB),
		}),
	);

const entrySpecs = (
	sizeClass: fc.Arbitrary<(typeof SIZE_CLASSES)[number]>,
	maxVramMB: number,
) =>
	fc.uniqueArray(
		fc.record({
			id: fc.stringMatching(/^[a-z]{1,6}$/),
			sizeClass,
			vramRequiredMB: vramUpTo(maxVramMB),
			codeSpecialized: fc.boolean(),
		}),
		{ minLength: 1, maxLength: 6, selector: (spec) => spec.id },
	);

const pickOf = (specs: readonly EntrySpec[]) => {
	const { chosen } = selectFeasible({
		catalog: specs.map((spec) => webllmEntry(spec)),
		capabilities: fakeCaps(),
		adapters: WEBLLM,
	});
	return specs.find((spec) => spec.id === chosen?.id);
};

describe.skip('selectFeasible — properties', () => {
	it('the default pick is one of the feasible entries', () => {
		fc.assert(
			fc.property(
				entrySpecs(fc.constantFrom(...SIZE_CLASSES), INFEASIBLE_MAX_MB),
				(specs) => {
					fc.pre(specs.some((spec) => spec.vramRequiredMB <= FEASIBLE_MAX_MB));
					const { feasible, chosen } = selectFeasible({
						catalog: specs.map((spec) => webllmEntry(spec)),
						capabilities: fakeCaps(),
						adapters: WEBLLM,
					});
					expect(feasible).toContain(chosen);
				},
			),
		);
	});

	it('a small entry with no declared VRAM is affordable: it is the default pick over any tiny entries', () => {
		fc.assert(
			fc.property(
				entrySpecs(fc.constant('tiny'), FEASIBLE_MAX_MB),
				(tinies) => {
					const undeclared = webllmEntry({
						id: 'undeclared',
						sizeClass: 'small',
					});
					const { chosen } = selectFeasible({
						catalog: [...tinies.map((spec) => webllmEntry(spec)), undeclared],
						capabilities: fakeCaps(),
						adapters: WEBLLM,
					});
					expect(chosen).toBe(undeclared);
				},
			),
		);
	});

	it('where some entry declares VRAM within the ceiling, the default pick does too', () => {
		fc.assert(
			fc.property(
				entrySpecs(fc.constantFrom(...SIZE_CLASSES), FEASIBLE_MAX_MB),
				(specs) => {
					fc.pre(specs.some((spec) => spec.vramRequiredMB <= COST_CEILING_MB));
					expect(pickOf(specs)?.vramRequiredMB).toBeLessThanOrEqual(
						COST_CEILING_MB,
					);
				},
			),
		);
	});

	it('within one size class, all affordable, the default pick declares the largest VRAM', () => {
		fc.assert(
			fc.property(
				entrySpecs(fc.constant('small'), COST_CEILING_MB),
				(specs) => {
					expect(pickOf(specs)?.vramRequiredMB).toBe(
						Math.max(...specs.map((spec) => spec.vramRequiredMB)),
					);
				},
			),
		);
	});
});
