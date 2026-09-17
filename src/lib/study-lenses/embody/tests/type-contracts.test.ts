/**
 * Type-contract assertions for the embody spine (Phase-0 test artifact:
 * type-level claims, live-green, enforced by tsc — an unused @ts-expect-error
 * is itself a compile error). Behavioural claims — a guard accepts its own
 * build's facts, a build never throws, published data is frozen — are the
 * conformance suite's to pin, not this file's; the rows marked as limits
 * record what the type system cannot refuse.
 */

import { describe, expect, it } from 'vitest';

import type {
	Applicability,
	BarringEdge,
	Embodiment,
	EmbodimentModule,
	PhaseSpec,
	ResolvedSnippet,
	Snippet,
	SnippetApplicability,
	StageCause,
} from '../types.js';

type JsShapedFacts = {
	readonly tokens: ReadonlyArray<string>;
	readonly ok: boolean;
};

function isJsShaped(facts: unknown): facts is JsShapedFacts {
	return typeof facts === 'object' && facts !== null && 'tokens' in facts;
}

describe('type-contracts', () => {
	describe('the snippet', () => {
		it('source alone makes a snippet', () => {
			const snippet: Snippet = { source: 'let x = 1' };
			expect(snippet.lang).toBe(undefined);
		});

		it('rejects the retired type member', () => {
			// @ts-expect-error — `type` is the JavaScript module's snippet type, not a member of the shell's snippet; the goal axis is `goal`
			const wrong: Snippet = { source: '', type: 'module' };
			expect(wrong.source).toBe('');
		});

		it('a resolved snippet is a snippet', () => {
			const resolved: ResolvedSnippet = { source: '', goal: undefined };
			const snippet: Snippet = resolved;
			expect(snippet).toBe(resolved);
		});

		it('a snippet is not a resolved snippet', () => {
			const snippet: Snippet = { source: '' };
			// @ts-expect-error — the goal key is what "decided" means; a builder never receives an unresolved snippet
			const resolved: ResolvedSnippet = snippet;
			expect(resolved).toBe(snippet);
		});
	});

	describe('phases', () => {
		it('a novel phase name is a phase spec — no closed union can be required', () => {
			const spec: PhaseSpec = {
				name: 'expand',
				label: 'Expand · macros',
				shortLabel: 'Expand',
			};
			expect(spec.name).toBe('expand');
		});

		it("accepts 'source' as a phase name — the reservation is an intake check, a recorded limit", () => {
			const spec: PhaseSpec = {
				name: 'source',
				label: 'Source',
				shortLabel: 'Source',
			};
			expect(spec.name).toBe('source');
		});
	});

	describe('the stage cause and the barring edge', () => {
		it('rejects a cause without framing', () => {
			// @ts-expect-error — framing is required: the stage name is machine vocabulary no surface may draw
			const wrong: StageCause = {
				stage: 'tokens',
				message: 'Unexpected token',
			};
			expect(wrong.stage).toBe('tokens');
		});

		it('a plain position is a cause member', () => {
			const cause: StageCause = {
				stage: 'tokens',
				framing: 'the spelling broke here',
				message: 'Unterminated string constant',
				offset: 8,
				position: { line: 1, column: 8 },
			};
			expect(cause.position?.line).toBe(1);
		});

		it('null is the open embodiment', () => {
			const embodiment: Embodiment = { barringEdge: null, facts: undefined };
			expect(embodiment.barringEdge).toBe(null);
		});

		it('rejects an edge without its cause', () => {
			// @ts-expect-error — an edge is the first barred phase and the cause together
			const wrong: BarringEdge = { from: 'ast' };
			expect(wrong.from).toBe('ast');
		});

		it('rejects an absent edge — the value is null, never undefined', () => {
			// @ts-expect-error — barringEdge is a required member: null says every phase is open
			const wrong: Embodiment = { facts: undefined };
			expect(wrong.facts).toBe(undefined);
		});
	});

	describe('opaque facts', () => {
		it('facts are unreadable without the guard', () => {
			const embodiment: Embodiment = {
				barringEdge: null,
				facts: { tokens: [], ok: true },
			};
			// @ts-expect-error — `facts` is unknown on the envelope; only the module's guard narrows it
			const { tokens } = embodiment.facts;
			expect(tokens).toEqual([]);
		});

		it('facts are readable behind a guard that narrows unknown', () => {
			const embodiment: Embodiment = {
				barringEdge: null,
				facts: { tokens: ['let'], ok: true },
			};
			const count = isJsShaped(embodiment.facts)
				? embodiment.facts.tokens.length
				: -1;
			expect(count).toBe(1);
		});

		it('a Map-bearing facts shape is accepted — the freeze is behavioural, a recorded limit', () => {
			const embodiment: Embodiment = {
				barringEdge: null,
				facts: new Map<string, number>(),
			};
			expect(embodiment.facts).toBeInstanceOf(Map);
		});
	});

	describe('the two applicabilities', () => {
		it('a snippet-only applicability is assignable to the consumer type', () => {
			const snippetOnly: SnippetApplicability = (snippet) =>
				snippet.lang === 'js';
			const consumer: Applicability = snippetOnly;
			expect(consumer({ source: '', lang: 'js' })).toBe(true);
		});

		it('the consumer type is assignable to the module type — the mirror holds, a recorded limit', () => {
			const consumer: Applicability = (_snippet, embodiment) =>
				embodiment !== undefined;
			const snippetOnly: SnippetApplicability = consumer;
			expect(snippetOnly({ source: '' })).toBe(false);
		});

		it('rejects a required second parameter on the module type', () => {
			// @ts-expect-error — the compiler refuses a required embodiment where the module's opt-in reads the snippet alone
			const wrong: SnippetApplicability = (
				_snippet: Snippet,
				embodiment: Embodiment,
			) => embodiment.barringEdge === null;
			expect(typeof wrong).toBe('function');
		});

		it('a consumer applicability accepts a resolved snippet beside an embodiment', () => {
			const consumer: Applicability = (snippet, embodiment) =>
				embodiment !== undefined && snippet.goal === 'module';
			const resolved: ResolvedSnippet = { source: '', goal: 'module' };
			expect(consumer(resolved, { barringEdge: null, facts: undefined })).toBe(
				true,
			);
		});

		it('rejects an asynchronous applicability', () => {
			// @ts-expect-error — an applicability is cheap and synchronous; a promise is not a boolean
			const wrong: SnippetApplicability = () => Promise.resolve(true);
			expect(typeof wrong).toBe('function');
		});
	});

	describe('the embodiment module', () => {
		it('a JS-shaped module literal satisfies the contract', () => {
			const module = {
				id: 'js',
				label: 'JavaScript',
				phases: [{ name: 'tokens', label: 'Tokens', shortLabel: 'Tokens' }],
				goals: ['module', 'script'],
				applicability: (snippet) => snippet.lang === 'js',
				build: (snippet) => ({
					barringEdge: null,
					facts: { tokens: snippet.source.split(' '), ok: true },
				}),
				guard: isJsShaped,
			} satisfies EmbodimentModule<JsShapedFacts>;
			expect(module.goals[0]).toBe('module');
		});

		it('a module publishing its own facts type is assignable to the bare module — a roster types', () => {
			const typed = {} as EmbodimentModule<JsShapedFacts>;
			const roster: ReadonlyArray<EmbodimentModule> = [typed];
			expect(roster).toHaveLength(1);
		});

		it('a builder cannot be handed an unresolved snippet', () => {
			const build: EmbodimentModule['build'] = (resolved) => ({
				barringEdge: null,
				facts: resolved.goal,
			});
			const snippet: Snippet = { source: '' };
			// @ts-expect-error — build receives the resolved snippet; the goal key is what "decided" means
			const embodiment = build(snippet);
			expect(embodiment).toBeDefined();
		});

		it('a build may return its embodiment behind a promise', () => {
			const build: EmbodimentModule<JsShapedFacts>['build'] = () =>
				Promise.resolve({
					barringEdge: null,
					facts: { tokens: [], ok: true },
				});
			expect(typeof build).toBe('function');
		});

		it('rejects a module without a guard', () => {
			// @ts-expect-error — the guard is a required member: the one way a consumer narrows the opaque facts
			const wrong: EmbodimentModule = {
				id: 'scm',
				label: 'Scheme',
				phases: [],
				applicability: () => true,
				build: () => ({ barringEdge: null, facts: undefined }),
			};
			expect(wrong.id).toBe('scm');
		});

		it('rejects a boolean-returning guard where a predicate is required', () => {
			const wrong: EmbodimentModule<JsShapedFacts> = {
				id: 'js',
				label: 'JavaScript',
				phases: [],
				applicability: () => true,
				build: () => ({ barringEdge: null, facts: { tokens: [], ok: true } }),
				// @ts-expect-error — a guard narrows; a plain boolean says nothing about the facts' shape
				guard: (facts: unknown) => facts !== null,
			};
			expect(wrong.id).toBe('js');
		});

		it('rejects an empty goals tuple', () => {
			const wrong: EmbodimentModule = {
				id: 'scm',
				label: 'Scheme',
				phases: [],
				// @ts-expect-error — goals is optional, but where present it holds at least one name, the default
				goals: [],
				applicability: () => true,
				build: () => ({ barringEdge: null, facts: undefined }),
				guard: (facts: unknown): facts is undefined => facts === undefined,
			};
			expect(wrong.id).toBe('scm');
		});
	});
});
