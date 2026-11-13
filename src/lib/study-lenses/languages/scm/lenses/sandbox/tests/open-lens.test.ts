/**
 * Examples for the courier's moves: each refusal, the unanswered build, and an
 * opening over the real Scheme module and slot-fill.
 */

import { describe, expect, it, vi } from 'vitest';

import type {
	Embodiment,
	EmbodimentModule,
} from '../../../../../contracts/embodiments/types.js';
import type { GenericLens } from '../../../../../contracts/lenses/types.js';
import schemeModule from '../../../embodiments/scm/index.js';
import slotFillLens from '../../slot-fill/index.jsx';
import openLens from '../open-lens.js';

const EMBODIMENT = { built: true } as unknown as Embodiment;

function fakeModule(
	overrides: Partial<EmbodimentModule> = {},
): EmbodimentModule {
	return {
		id: 'fake',
		label: 'fake',
		phases: [],
		applicability: () => true,
		build: () => EMBODIMENT,
		guard: (_facts: unknown): _facts is unknown => true,
		...overrides,
	};
}

function fakeLens(overrides: Partial<GenericLens> = {}): GenericLens {
	return {
		name: 'fake',
		label: 'fake',
		applicability: () => true,
		main: () => null,
		...overrides,
	};
}

describe.skip('openLens', () => {
	it('refuses for the module, building nothing, where the module does not serve the program', () => {
		const build = vi.fn(() => EMBODIMENT);
		const opening = openLens(
			fakeLens(),
			fakeModule({ applicability: () => false, build }),
			'(a)',
		);
		expect(opening).toEqual({ kind: 'refused', reason: 'module' });
		expect(build).not.toHaveBeenCalled();
	});

	it('says the build did not answer at once where it returns a promise', () => {
		const opening = openLens(
			fakeLens(),
			fakeModule({ build: () => Promise.resolve(EMBODIMENT) }),
			'(a)',
		);
		expect(opening).toEqual({ kind: 'async' });
	});

	it('refuses for the lens where its gate refuses the snippet and the embodiment', () => {
		const applicability = vi.fn(() => false);
		expect(openLens(fakeLens({ applicability }), fakeModule(), '(a)')).toEqual({
			kind: 'refused',
			reason: 'lens',
		});
		expect(applicability).toHaveBeenCalledWith(
			{ source: '(a)', lang: 'scm', goal: undefined },
			EMBODIMENT,
		);
	});

	it('opens with the snippet, the embodiment and the lens config', () => {
		const opening = openLens(
			fakeLens({ config: () => ({ seed: 7 }) }),
			fakeModule(),
			'(a)',
		);
		expect(opening).toEqual({
			kind: 'open',
			properties: {
				snippet: { source: '(a)', lang: 'scm', goal: undefined },
				embodiment: EMBODIMENT,
				config: { seed: 7 },
			},
		});
	});

	it('opens with an empty config where the lens has no config', () => {
		const opening = openLens(fakeLens(), fakeModule(), '(a)');
		expect(opening.kind === 'open' && opening.properties.config).toEqual({});
	});

	it('lets a throwing build throw', () => {
		const build = (): Embodiment => {
			throw new RangeError('too deep');
		};
		expect(() => openLens(fakeLens(), fakeModule({ build }), '(a)')).toThrow(
			RangeError,
		);
	});

	it('opens slot-fill over the Scheme module on a real program', () => {
		const opening = openLens(
			slotFillLens,
			schemeModule,
			'(define (square x) (* x x))',
		);
		expect(opening.kind).toBe('open');
	});
});
