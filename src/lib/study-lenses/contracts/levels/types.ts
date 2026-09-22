// cspell:ignore consultable reprojection unconstructible renderable

/**
 * The level spine: the contract every language level under
 * `language-levels/<key>/` exports. A level is a passive, consultable
 * library — data and pure functions; never a plugin, never an actor.
 *
 * Two type-only edges, no runtime edge, and **neither is the parser's**:
 * this file consumes only leaf-published contracts — the screening leaf's
 * `Violation` and `SourceRange`, and the distilling leaf's `ParseFacts` and
 * `UnresolvedReference`. Each is **re-exported rather than re-declared**,
 * on one ground: a shape shared by the machinery that produces it and the
 * levels that consume it is one contract, and a second declaration would be
 * a second source. (Levels themselves still read acorn; this spine no
 * longer does.) The snippet-type vocabulary is a local structural mirror,
 * so no type edge runs from levels into embody.
 *
 * ⚠ **That invariant now rests on a constraint nothing enforces:**
 * `../../languages/js/lib/distilling/types.ts` must import `acorn` only. Whatever that file
 * imports becomes a type edge of this spine, so an embody import there
 * would drag embody into the level region silently, and the repo's existing
 * subsystem-boundary zones do not reach it — they bar `<subsystem>/lib/**`,
 * and the shared leaf tier is not under a subsystem. A lint rule targeting
 * that file could enforce it; none does yet.
 *
 * Region docs: ./README.md (mechanics) · ./DOCS.md (architecture). The
 * package glossary (../README.md) owns the shared vocabulary.
 */

import type { ParseFacts } from '../../languages/js/lib/distilling/types.js';
import type { Violation } from '../../languages/js/lib/screening/types.js';

// ─────────────────────────────────────────────────────────────────────────────
// The violation vocabulary, published here for every level-side consumer
//
// Declared by the screening leaf, which produces violations. `Violation` is
// re-exported because levels hand violations on and the shape must be one
// contract; `SourceRange` alongside it because it is `Violation.location`'s
// type — a level naming that field would otherwise reach past the region
// boundary for it. What the leaf cannot say, knowing nothing of levels:
//
// No level controls the parse. A range is offsets rather than line/column
// precisely because offsets are unconditional — a line/column range would
// depend on a parser option the parse facts cannot express, and no level sets
// it. Editor surfaces take offsets directly; a level never converts, having no
// source text to count lines in.
//
// And enforcement posture is global. Whether violations block anything is the
// orchestrator's ruling over the whole program, never a property of one
// violation — which is why a violation carries no severity.
// ─────────────────────────────────────────────────────────────────────────────

export type {
	SourceRange,
	Violation,
} from '../../languages/js/lib/screening/types.js';

// ─────────────────────────────────────────────────────────────────────────────
// Foreign vocabulary, mirrored
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Whether a program is treated as a script or a module. A local structural
 * mirror of the package's snippet-type vocabulary — never imported from
 * embody.
 */
export type SnippetType = 'script' | 'module';

// ─────────────────────────────────────────────────────────────────────────────
// The parse facts a validator consumes
// ─────────────────────────────────────────────────────────────────────────────

// Declared by the distilling leaf, which produces them from the embodiment's
// parse and scope-analysis stages. Re-exported here for the same reason
// `Violation` is: one shape, one source. What the leaf cannot say, knowing
// nothing of levels:
//
// The escape list is a level-blind fact with level-owned meaning. The leaf
// reports only that no program scope resolves a name; whether that name is
// the realm's, the runtime's, or a violation is each level's own vocabulary
// ruling. A level reads `name` as that ruling's datum, `node` as a
// violation's anchor — borrowed, never frozen by a level — and `nodePath`
// as the canonical identity the violation carries.
//
// And a validator is never consulted about a program that did not parse or
// whose scope analysis did not complete: the leaf's bundle is
// unconstructible in that case, so the undetermined verdict is the caller's,
// produced without asking any level.
export type {
	ParseFacts,
	UnresolvedReference,
} from '../../languages/js/lib/distilling/types.js';

// ─────────────────────────────────────────────────────────────────────────────
// Level data channels
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Reference and notional-machine documentation, as renderable markdown.
 * Prose about the machine — the models are the machine as data.
 */
export type LevelDocs = {
	readonly reference: string;
	readonly notionalMachine: string;
};

/**
 * Editor-support data in three channels — completion, hover, format —
 * consumed by the one generic editor adapter when the level is selected.
 * The channels' inner shapes belong to that adapter's contract; a level
 * ships data, never editor code. Lint diagnostics are NOT here: they are a
 * presentation adapter over the same validate result, never a second
 * validation source.
 */
export type EditorSupport = Readonly<
	Record<'completion' | 'hover' | 'format', unknown>
>;

/**
 * A pure function deriving one semantic model. Input and output are the
 * level's own — a realm model needs no program at all, a trace
 * interpretation reads execution — so the spine pins neither; consumers know
 * the concrete shapes by importing the level directly. A spine-holder never
 * invokes a builder: a zero-argument call type-checks to `unknown` but is
 * meaningless — invocation is sound only through a concrete level import.
 */
export type ModelBuilder = (...inputs: never[]) => unknown;

/**
 * The level's semantic-model builders: one exported builder per model —
 * per-use construction, single algorithmic truth.
 */
export type ModelBuilders = Readonly<Record<string, ModelBuilder>>;

// ─────────────────────────────────────────────────────────────────────────────
// The level spine
// ─────────────────────────────────────────────────────────────────────────────

/**
 * What every language level exports. Stateless and pure throughout: the
 * same parse facts produce the same violations, and callers own all
 * memoization.
 *
 * @remarks
 * `key` is the registry identity; the empty key is reserved for the
 * none-state, whose selector entry is a label and not a level — the
 * none-state needs no type, it is `key === ''` claimed by nobody. Injection
 * is append-only; a key collision is a loud composition error. Levels never
 * ship lenses.
 */
export type LanguageLevel = {
	readonly key: string;
	readonly label: string;
	readonly validate: (facts: ParseFacts) => ReadonlyArray<Violation>;
	readonly snippetTypes: ReadonlyArray<SnippetType>;
	readonly docs: LevelDocs;
	readonly editorSupport: EditorSupport;
	readonly models: ModelBuilders;
};
