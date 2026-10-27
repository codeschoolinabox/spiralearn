/**
 * Type-contract assertions for the lens kind's generic form (type-level
 * claims, live-green, enforced by tsc — an unused @ts-expect-error is itself a
 * compile error). What a mounted lens does is each lens's own suite to pin.
 */

import type { ComponentType } from 'react';
import { describe, expect, expectTypeOf, it } from 'vitest';

import type {
	Embodiment,
	ResolvedSnippet,
	Snippet,
} from '../../embodiments/types.js';
import type {
	GenericLens,
	GenericLensProperties,
	Lens,
	LensConfig,
	LensProperties,
} from '../types.js';

type GenericFacts = NonNullable<GenericLensProperties['embodiment']>['facts'];

const renderNothing: ComponentType<GenericLensProperties> = () => null;
const renderNothingJs: ComponentType<LensProperties> = () => null;

describe('type-contracts', () => {
	describe('the generic form', () => {
		it('a snippet-only applicability makes a generic lens', () => {
			const lens: GenericLens = {
				name: 'echo',
				label: 'say it back',
				applicability: (snippet) => snippet.lang === 'scm',
				main: renderNothing,
			};
			expect(lens.applicability({ source: '', lang: 'scm' })).toBe(true);
		});

		it('its gate reads the embodiment beside the snippet', () => {
			const lens: GenericLens = {
				name: 'echo',
				label: 'say it back',
				applicability: (_snippet, embodiment) => embodiment !== undefined,
				main: renderNothing,
			};
			const embodiment: Embodiment = { barringEdge: null, facts: {} };
			expect(lens.applicability({ source: '' }, embodiment)).toBe(true);
		});

		it('rejects a gate that requires the embodiment', () => {
			const lens: GenericLens = {
				name: 'echo',
				label: 'say it back',
				// @ts-expect-error — the embodiment is optional: a snippet-only call must type
				applicability: (_snippet: Snippet, embodiment: Embodiment) =>
					embodiment.barringEdge === null,
				main: renderNothing,
			};
			expect(lens.name).toBe('echo');
		});

		it('rejects a lens without a label', () => {
			// @ts-expect-error — a learner reads the label wherever the lens is offered
			const wrong: GenericLens = {
				name: 'echo',
				applicability: () => true,
				main: renderNothing,
			};
			expect(wrong.name).toBe('echo');
		});

		it("declares 'source', the orchestrator's station, as its phase", () => {
			const lens: GenericLens = {
				name: 'echo',
				label: 'say it back',
				applicability: () => true,
				phase: 'source',
				main: renderNothing,
			};
			expect(lens.phase).toBe('source');
		});

		it('declares several phases as an array', () => {
			const lens: GenericLens = {
				name: 'echo',
				label: 'say it back',
				applicability: () => true,
				phase: ['skim', 'read'],
				main: renderNothing,
			};
			expect(lens.phase).toEqual(['skim', 'read']);
		});

		it('carries no recommend', () => {
			const lens: GenericLens = {
				name: 'echo',
				label: 'say it back',
				applicability: () => true,
				main: renderNothing,
				// @ts-expect-error — a recommendation names a lens of the JavaScript form
				recommend: () => [],
			};
			expect(lens.name).toBe('echo');
		});
	});

	describe('the props', () => {
		it('an absent embodiment is undefined, passed explicitly', () => {
			const properties: GenericLensProperties = {
				snippet: { source: '(* x x)', lang: 'scm' },
				embodiment: undefined,
				config: {},
			};
			expect(properties.embodiment).toBe(undefined);
		});

		it('rejects props without the embodiment key', () => {
			// @ts-expect-error — the key is always present; undefined says no module opted in
			const wrong: GenericLensProperties = {
				snippet: { source: '' },
				config: {},
			};
			expect(wrong.config).toEqual({});
		});

		it('rejects props without the snippet', () => {
			// @ts-expect-error — the snippet is always handed over
			const wrong: GenericLensProperties = {
				embodiment: undefined,
				config: {},
			};
			expect(wrong.config).toEqual({});
		});

		it('rejects props without the configuration', () => {
			// @ts-expect-error — the resolved configuration is always handed over
			const wrong: GenericLensProperties = {
				snippet: { source: '' },
				embodiment: undefined,
			};
			expect(wrong.embodiment).toBe(undefined);
		});

		it('the props are two arms, each of the three keys, read-only', () => {
			expectTypeOf<GenericLensProperties>().toEqualTypeOf<
				| {
						readonly snippet: ResolvedSnippet;
						readonly embodiment: Embodiment;
						readonly config: LensConfig;
				  }
				| {
						readonly snippet: Snippet;
						readonly embodiment: undefined;
						readonly config: LensConfig;
				  }
			>();
			expect(true).toBe(true);
		});

		it('beside an embodiment the snippet is resolved', () => {
			// @ts-expect-error — beside an embodiment the goal key is always present
			const wrong: GenericLensProperties = {
				snippet: { source: '' },
				embodiment: { barringEdge: null, facts: {} },
				config: {},
			};
			expect(wrong.config).toEqual({});
		});

		it('facts stay opaque to a generic lens', () => {
			const facts: GenericFacts = { tree: [] };
			// @ts-expect-error — `facts` is unknown on the envelope; only the module's guard narrows it
			const { tree } = facts;
			expect(tree).toEqual([]);
		});
	});

	describe('two forms, kept apart', () => {
		it('a JavaScript-form lens is not a generic lens', () => {
			const js: Lens = {
				name: 'echo',
				label: 'say it back',
				applicability: () => true,
				main: renderNothingJs,
			};
			// @ts-expect-error — its gate reads JavaScript facts and its main takes the JavaScript embodiment
			const generic: GenericLens = js;
			expect(generic.name).toBe('echo');
		});

		it('a generic lens is not a JavaScript-form lens', () => {
			const generic: GenericLens = {
				name: 'echo',
				label: 'say it back',
				applicability: () => true,
				main: renderNothing,
			};
			// @ts-expect-error — the live orchestrator's roster holds the JavaScript form only
			const js: Lens = generic;
			expect(js.name).toBe('echo');
		});
	});
});
