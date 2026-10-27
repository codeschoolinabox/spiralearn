/**
 * The lens kind's contract: what every lens exports — a text lens from
 * `lenses/<name>/`, a machine lens from `languages/<id>/lenses/<name>/`. A
 * lens is the component kind of study utility, in two forms: `Lens`, over the
 * JavaScript embodiment — `Gateable` (its structural view) extended with the
 * fields only a component needs — and `GenericLens`, over the embodiment
 * spine's generic embodiment, which each language extends with its own facts.
 *
 * Region docs: ./README.md (kind mechanics) · ./DOCS.md (architecture).
 * The package glossary (../README.md) owns the shared vocabulary.
 */

import type { ComponentType } from 'react';

import type {
	Embodiment,
	Gateable,
} from '../../languages/js/embodiments/js/types.js';
import type {
	Applicability,
	Embodiment as GenericEmbodiment,
	PhaseName,
	ResolvedSnippet,
	Snippet,
} from '../embodiments/types.js';

// ─────────────────────────────────────────────────────────────────────────────
// Configuration
// ─────────────────────────────────────────────────────────────────────────────

/**
 * The only value types `LensConfig` admits. Functions, symbols, dates, and
 * class instances are excluded so config hashes stay deterministic.
 */
export type SerializablePrimitive = string | number | boolean | null;

export type SerializableValue =
	| SerializablePrimitive
	| ReadonlyArray<SerializablePrimitive>;

/**
 * A lens's configuration — a flat record of primitives and primitive
 * arrays. Flat by design: per-lens defaults merge with host overrides and
 * learner tweaks without schema drift.
 */
export type LensConfig = Readonly<Record<string, SerializableValue>>;

// ─────────────────────────────────────────────────────────────────────────────
// Props
// ─────────────────────────────────────────────────────────────────────────────

/**
 * What every lens's main component receives — exactly two things.
 *
 * @remarks
 * Both arrive frozen; a lens never mutates either. `config` here is the
 * RESOLVED record — the output of the lens's `config` factory (same word,
 * two roles: the envelope field is the factory, this prop is its result).
 * No phase discriminator crosses: a multi-phase lens derives what to show
 * from the facts alone.
 */
export type LensProperties = {
	readonly embodiment: Embodiment;
	readonly config: LensConfig;
};

// ─────────────────────────────────────────────────────────────────────────────
// Recommendation
// ─────────────────────────────────────────────────────────────────────────────

/**
 * A lens's proposal of a next study step. Proposed by a lens's `recommend`;
 * ranked and rendered by the orchestrator, through the enforcement mask.
 */
export type Recommendation = {
	/**
	 * The proposed lens — usually a self-reference closing over the module
	 * const; a lens may also propose another lens it imports. Injected
	 * lenses cannot be targeted this way — accepted.
	 */
	readonly lens: Lens;
	/**
	 * Configuration overrides the proposal opens with. They enter the
	 * target lens's cascade as an override layer — the learner's own tweaks
	 * stay the final layer, and the target's factory still applies.
	 */
	readonly config: Partial<LensConfig>;
	/**
	 * Normalized to the 0–1 range, higher ranks first — the shared scale
	 * that makes ranking across lenses meaningful.
	 */
	readonly relevance: number;
	/** The proposal's own display copy. */
	readonly label: string;
};

// ─────────────────────────────────────────────────────────────────────────────
// The lens kind
// ─────────────────────────────────────────────────────────────────────────────

/**
 * The component kind of study utility: `Gateable` extended — strictly
 * additively — with the component-kind fields.
 *
 * @remarks
 * Totality: `main` may assume this lens's applicability held over the
 * embodiment's facts; mounting it otherwise is a consumer bug. For this
 * kind, refusal-as-data is realized at the gate — a lens that cannot serve
 * is never offered, so `main` carries no refusal arm.
 */
export type Lens = Gateable & {
	/**
	 * What a learner reads where this lens is offered — the rail's tray
	 * entries and the nameplate's occupant form. REQUIRED, because `name` is
	 * machine vocabulary and no surface may draw it: a learner reads
	 * _rebuild the order_, never `parsons`. Authored by the lens, because a
	 * lens's own name for itself is not a consuming region's to key.
	 *
	 * ONE TEST GOVERNS IT, and it is the same one the orchestrator applies to
	 * every string it keys: would a learner who never read this package's
	 * glossary understand it? So a label carries no contract vocabulary —
	 * not `lens`, not `phase` as a machine name, not a mark value — and a
	 * lens whose honest answer is "no learner meets this" belongs off the
	 * built-in roster rather than in a tray with a label nobody can read.
	 */
	readonly label: string;
	/** The React component — a thin wrapper over the lens's pure core. */
	readonly main: ComponentType<LensProperties>;
	/**
	 * Pure factory (the envelope's `config` role): receives the cascade's
	 * merged overrides, returns the complete configuration — defaults live
	 * inside. Absent = the shared merge applies the cascade directly. An
	 * override key present with `undefined` is treated as absent; `null` is
	 * a value.
	 */
	readonly config?: (overrides?: Partial<LensConfig>) => LensConfig;
	/** Propose next study steps for this embodiment. */
	readonly recommend?: (
		embodiment: Embodiment,
	) => ReadonlyArray<Recommendation>;
};

// ─────────────────────────────────────────────────────────────────────────────
// The generic form
// ─────────────────────────────────────────────────────────────────────────────

/**
 * What a generic-form lens's main component receives: the snippet, the active
 * embodiment where a module built one, and the resolved configuration.
 *
 * @remarks
 * The pair the embodiment spine routes to every consumer, plus the
 * configuration, in one of two arms. Beside an embodiment the snippet is the
 * resolved one — its goal decided against the module that built it; with no
 * embodiment, `embodiment` is `undefined` — a value, never a missing key — and
 * the snippet is as the host listed it. All three keys are always present, and
 * all three arrive frozen. The `facts` are opaque; a lens opens them only
 * through its own language module's guard, re-narrowing wherever they cross a
 * function boundary.
 */
export type GenericLensProperties =
	| {
			readonly snippet: ResolvedSnippet;
			readonly embodiment: GenericEmbodiment;
			readonly config: LensConfig;
	  }
	| {
			readonly snippet: Snippet;
			readonly embodiment: undefined;
			readonly config: LensConfig;
	  };

/**
 * The generic form of the lens kind: a lens over the embodiment spine's
 * generic embodiment, which each language extends with its own facts behind
 * its module's guard.
 *
 * @remarks
 * The same component kind as {@link Lens} — a name, a learner label, a gate,
 * an optional phase declaration, a main component and an optional
 * configuration factory, with the same totality: `main` may assume this
 * lens's applicability held over the pair it receives. Two fields differ in
 * what they read. The gate is the spine's consumer applicability, over the
 * snippet and the active embodiment where one was built, so a language-bound
 * lens answers `false` to every other module's embodiment. A phase name is
 * the active module's, or `source`, the orchestrator's own station, which a
 * machine lens may declare too.
 *
 * No `recommend`: a {@link Recommendation} names a lens of the JavaScript
 * form, and ranking proposals across both forms belongs to an orchestrator
 * that mounts both. The live orchestrator mounts the JavaScript form only; a
 * generic-form lens is mounted by its host.
 */
export type GenericLens = {
	/** The lens's identity within the kind, as {@link Lens}'s `name`. */
	readonly name: string;
	/**
	 * What a learner reads where this lens is offered. The same rule as
	 * {@link Lens}'s `label`: no contract vocabulary, authored by the lens.
	 */
	readonly label: string;
	/**
	 * Whether this lens serves the snippet and the active embodiment — cheap,
	 * pure and synchronous, opening the facts only through the module's guard.
	 */
	readonly applicability: Applicability;
	/**
	 * Declared phase(s): the active module's phase names, or `source`. Absent =
	 * panel-excluded: the lens mounts only by explicit request.
	 */
	readonly phase?: PhaseName | ReadonlyArray<PhaseName>;
	/** The React component — a thin wrapper over the lens's pure core. */
	readonly main: ComponentType<GenericLensProperties>;
	/**
	 * Pure factory, as {@link Lens}'s `config`: the cascade's merged overrides
	 * in, the complete configuration out, defaults inside.
	 */
	readonly config?: (overrides?: Partial<LensConfig>) => LensConfig;
};
