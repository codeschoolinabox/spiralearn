/**
 * @file THE PROTO CONTRACT. Every prototype satisfies this and nothing else.
 *
 * The point of a single contract is comparison: eight protos rendering the same
 * `skim()` of the same source in the same frame, switchable from one picker.
 * A proto that invents its own page cannot be A/B'd against its neighbours, and
 * A/B is the entire purpose of this bench.
 *
 * This whole tree is DISPOSABLE. No tests, no lint, no typecheck gate. When a
 * proto earns a place it gets rewritten under the real governance in
 * 0-curricula; nothing here is ported by copy-paste.
 */

import type { ComponentType } from 'react';

export type { View, ViewProperties, ViewMode, SourceIndex, SourceSegment,
	LeafKind,
	WeightMetric,
	ConsSexp,
	ConsSequence,
	ConsPath,
	ConsSpansByPath,
	ConsProjection,
	Projection,
} from './views/contract.js';
export {
	indexSource,
	segmentSource,
	chainOf,
	sexpAt,
	classifyLeaves,
	displayLeaf,
	weighSexp,
	abbreviateLeaf,
	ABBREVIATION_NAMES,
	SPECIAL_FORMS,
	consFromTree,
	isConsPair,
	consAsSexp,
	consSpansAsSpans,
	translatePath,
	structuralToCons,
	structuralToElements,
} from './views/contract.js';
import type { View } from './views/contract.js';

// Re-exported from the real library so protos import their types from one place.
export type {
	Leaf,
	Branch,
	Sexp,
	SexpSequence,
	SexpPath,
	SpansByPath,
	SkimResult,
} from '/Users/master/Documents/0-teach-code/0-spiralearn/0-curriculum-committee/0-curricula/src/lib/study-lenses/lib/scheming/skimming/types.js';

export type {
	SourcePosition,
	SourceSpan,
	SourceFailure,
	SourceFailureCause,
} from '/Users/master/Documents/0-teach-code/0-spiralearn/0-curriculum-committee/0-curricula/src/lib/study-lenses/lib/scheming/lib/lexing/types.js';

import type { Sexp, SexpPath, SexpSequence, SkimResult } from '/Users/master/Documents/0-teach-code/0-spiralearn/0-curriculum-committee/0-curricula/src/lib/study-lenses/lib/scheming/skimming/types.js';

/** What the harness hands every proto on every render. */
export type ProtoProperties = {
	/** The raw Scheme text, exactly as it sits in the harness textarea. */
	readonly source: string;
	/** `skim(source)`, computed once by the harness and shared by all protos. */
	readonly skim: SkimResult;
	/** The harness's shared slider, 0..100. Interpret it however your proto wants. */
	readonly difficulty: number;
	/** Re-rolled by the harness. Use it for reproducible blanking/shuffling. */
	readonly seed: number;

	/**
	 * THE SECOND AXIS. Every view the bench knows, the one currently chosen, and
	 * the setter — so a learner toggles the picture without leaving the exercise.
	 * An exercise that hides the source must filter to `!view.needsSource`.
	 */
	readonly views: ReadonlyArray<View>;
	readonly view: View;
	readonly selectView: (id: string) => void;
	/**
	 * THE AXIS ABOVE VIEWS — which answer about the source is on screen.
	 * `<ViewPicker>` in the shell draws both levels; an exercise passes it
	 * through and does not build its own.
	 */
	readonly projection: Projection;
	readonly selectProjection: (projection: Projection) => void;
};

/** The default export of every `protos/<id>/index.tsx`. */
export type Proto = {
	/** Must equal the proto's directory name. */
	readonly id: string;
	/** Shown in the picker. A verb phrase: what the student does. */
	readonly label: string;
	/** One line under the picker: the exercise in a sentence. */
	readonly blurb: string;
	/** The surface itself. */
	readonly view: ComponentType<ProtoProperties>;
	/**
	 * The gate, prototyped here so it is visible and testable before it becomes
	 * a real `Lens.applicability`. Return false and the bench greys the proto out
	 * and says why. Omit it and the proto always applies.
	 * `balance` uses this: it applies only to source that is actually broken.
	 */
	readonly applicability?: (skim: SkimResult) => boolean;
	/** Shown when `applicability` refuses. */
	readonly refusal?: string;
};

/**
 * A tiny seeded PRNG, shared so that two protos given the same seed blank and
 * shuffle the same way — which makes them comparable side by side.
 * mulberry32.
 */
export const makeRandom = (seed: number): (() => number) => {
	let state = seed >>> 0;
	return () => {
		state = (state + 0x6d2b79f5) >>> 0;
		let t = state;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
};

/**
 * Walk every sexp in a tree, deepest-last, handing each its `$`-rooted path.
 * Provided because every proto needs it and eight hand-rolled copies would
 * disagree about path syntax — which must match `skim`'s `spans` keys exactly.
 */
export const walkSexps = (
	tree: SexpSequence,
	visit: (sexp: Sexp, path: SexpPath, depth: number) => void,
): void => {
	const step = (sexp: Sexp, path: SexpPath, depth: number): void => {
		visit(sexp, path, depth);
		if (typeof sexp === 'string') return;
		sexp.forEach((child, index) => step(child, path + '.' + index, depth + 1));
	};
	tree.forEach((sexp, index) => step(sexp, '$.' + index, 0));
};
