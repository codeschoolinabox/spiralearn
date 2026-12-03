/**
 * The evaluator kind's contract: the envelope every evaluator satisfies, what
 * it is driven with, the handle lattice it answers with, and the shared
 * vocabulary types. README.md carries the domain model and the glossary;
 * DOCS.md carries the architectural sketch this file locks.
 *
 * Deliberately NOT declared here, so the boundary is visible: any language's
 * program type (each language declares its own, in its folder under
 * `evaluators/`);
 * per-evaluator handles, results, options, event unions and error
 * taxonomies (each evaluator's own types); budgets and caps on a run, which
 * are a language's own configuration; the execution-handle library's
 * construction seams.
 */

import type { FolderNames } from '../message/types.js';
import type { NotionalMachineId } from '../nm/types.js';

/**
 * The id of an evaluator: the path of its directory under `evaluators/`, its
 * folders joined by `:` — its language's folder, then each folder down to its
 * own (`minimal:tally`); an evaluator at its language folder's `index.ts` has
 * the folder's name alone. Unique among the package's evaluators, as two
 * directories have two paths.
 */
export type EvaluatorId = string;

/**
 * The settle base every handle widens: awaitable, memoized result, cancel.
 *
 * The result promise ALWAYS fulfills — errors, timeouts, and cancellations
 * are data on the result, so no consumer writes a rejection path. `cancel` is
 * idempotent and answers from outside any loop; called before first
 * consumption it settles the run without spawning anything.
 *
 * A handle with an already-determined result and no stream satisfies this
 * base trivially — a settle-only evaluator is a legal evaluator.
 *
 * @remarks
 * The settle contract has a name beneath `Execution` because a handle may
 * settle without streaming, and the `…Handle` suffix is kept for
 * per-evaluator widenings.
 */
export type ExecutionBase<TResult> = PromiseLike<TResult> & {
	/** Resolves when the run settles. The same promise `await handle` reaches. */
	readonly result: Promise<TResult>;

	/** Stop the run. Idempotent; before first consumption, settles inert. */
	readonly cancel: () => void;
};

/**
 * The streaming handle: the settle base plus live step-through.
 *
 * Consumption is a closed list of exactly three touches, and the first of
 * them starts the run: the first iterator pull, an `await`/`.then`
 * subscription, or a `.result` property access. Construction never starts it
 * — creation is inert.
 *
 * One-shot: a settled handle does not replay its events; where the evaluator
 * lists them on its result, the result's events array is the record. An
 * iterator created and then abandoned holds the run —
 * break or cancel is the exit.
 *
 * TEvent and TResult are unconstrained on purpose: delivered events may be
 * richer than what crosses a worker boundary, payloads may themselves be
 * iterables or promises, and results are fully evaluator-owned. A streaming
 * evaluator that names a notional machine binds TEvent to that machine's
 * event type.
 */
export type Execution<TEvent, TResult> = AsyncIterable<TEvent> &
	ExecutionBase<TResult>;

/**
 * The kind's refusal-as-data shape: returned by main instead of a handle. An
 * imperatively-called function cannot refuse by not existing the way an
 * unmounted lens can — an evaluator invoked on a program it cannot serve
 * still answers, with data, never a throw at the learner. Typed synchronous
 * boundary throws remain a legal posture for an evaluator kind; an evaluator
 * says in its own documents which it takes.
 */
export type EvaluatorRefusal = {
	readonly refused: true;

	/**
	 * Why — in the evaluator's own words for a program it cannot serve; one
	 * shared wording per machinery for an environment that cannot host the
	 * run (README § Outcomes, errors, refusals owns the species pair).
	 */
	readonly reason: string;
};

/**
 * The kind's outcome vocabulary: six values. Each evaluator's own outcome
 * union is a SUBSET of this one, so the shared spellings are compiler-pinned;
 * an evaluator needing a value beyond the six extends the union in its own
 * types — the vocabulary is shared, never closed. A machinery's own
 * settlement vocabulary is a different layer's; each evaluator maps that
 * seam.
 */
export type EvaluationOutcome =
	| 'complete'
	| 'cancel'
	| 'fail'
	| 'timeout'
	| 'iteration-limit'
	| 'error';

/**
 * The protocol for an ask nobody answered: the event carries `respond`, so
 * resume rides the event, never the iterator. Answering twice is inert;
 * answering after teardown is a no-op, never a throw.
 *
 * Generic so a carrying evaluator binds its real shapes —
 * `PendingInteraction<PromptRequest, string>` — instead of inheriting an
 * `unknown`-parameter ceiling on `respond` (function parameters are
 * contravariant, so an `unknown`-fixed signature would bar every narrower
 * one). The defaults keep an unbound mention meaningful. The carrying
 * evaluator's event union supplies the discriminant.
 */
export type PendingInteraction<TRequest = unknown, TAnswer = unknown> = {
	readonly request: TRequest;
	readonly respond: (answer: TAnswer) => void;
};

/**
 * The kind envelope. The object itself is an evaluator's identity: its
 * language's embodiment module imports it directly, to list it and to ask it; `id` is the
 * path of its directory, as {@link EvaluatorId} says; `names` holds a label
 * and a description for each folder of that path, in path order — one entry
 * per folder, the last its own, each folder's declared once and read by the
 * members beneath it — and where a learner reads them is the orchestrator's to
 * state; `nm` names the
 * notional machine whose events it emits, or is `null` for an evaluator that emits none and only settles; `applicability`
 * is pure and
 * synchronous over the same program value `main` serves, and never runs the
 * program.
 *
 * `TProgram` is the program type its language declares: the canonical `source` and that language's own configuration, as one value. A language's
 * program value may carry more of what is known before a run — its parsed
 * tree, a static failure, a statically built environment — and the kind asks
 * only for `source`. No embodiment is among what an evaluator is handed. The
 * kind names no language's program type and no embodiment module's facts. `TFilter` is the
 * event-filtering configuration of the evaluator's notional machine; an
 * absent one emits everything.
 *
 * A per-evaluator handle intersects the base or the streaming handle. An
 * evaluator serving only part of its language's programs does not narrow its
 * program type — it accepts the language's program value and refuses, as
 * data, what it cannot serve.
 *
 * The members are declared as readonly function PROPERTIES, and that syntax
 * is contract, not style: method-shorthand parameters are bivariant, and
 * under them a misplaced program type is accepted silently.
 */
export type Evaluator<
	TProgram extends { readonly source: string } = never,
	TFilter = never,
	THandle extends ExecutionBase<unknown> = ExecutionBase<unknown>,
> = {
	readonly id: EvaluatorId;
	readonly names: ReadonlyArray<FolderNames>;
	readonly nm: NotionalMachineId | null;
	readonly applicability: (program: TProgram) => boolean;
	readonly main: (
		program: TProgram,
		filter?: TFilter,
	) => THandle | EvaluatorRefusal;
};
