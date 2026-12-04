/**
 * The embodiment kind's contract: the module every module directory under
 * `embodiments/` exports, what its build takes, the embodiment a build
 * returns, and the evaluation an embodiment carries. README.md carries the
 * domain model, the join contract
 * and the glossary; data-model.md carries who holds an embodiment and for how
 * long; DOCS.md carries the architectural sketch this file locks.
 *
 * This file imports its sibling kinds, type-only, and nothing else: no
 * parser, no component library, no editor type crosses it. A module's own
 * shapes live in that module's directory, under `embodiments/`, and reach a
 * consumer only through its guard.
 */

import type {
	Evaluator,
	EvaluatorId,
	EvaluatorRefusal,
	ExecutionBase,
} from '../evaluators/types.js';
import type { FeatureId, Features } from '../features/types.js';
import type { Entwinement, Placed, TextMap, Unplaced } from '../map/types.js';
import type {
	FolderNames,
	Message,
	ResolvedMessage,
} from '../message/types.js';
import type { NotionalMachineId } from '../nm/types.js';
import type { Pack } from '../pack/types.js';
import type { FileExtension, LanguageId, Snippet } from '../snippet/types.js';

// ─────────────────────────────────────────────────────────────────────────────
// Names
// ─────────────────────────────────────────────────────────────────────────────

/**
 * The id of an embodiment module: the path of its directory under
 * `embodiments/`, its folders joined by `:` — its language's folder, then each
 * folder down to its own (`minimal:bare`). A module's own folder is named for
 * the first file extension it reads; where several modules read one, and for
 * a test-only module, it has a name of its own. Unique
 * among the package's modules, as two directories have two paths.
 */
export type ModuleId = string;

/**
 * A phase name in a module's own vocabulary. Names are scoped to the module
 * that declares them, and the contract reserves none.
 */
export type PhaseName = string;

/**
 * A stage name in a module's own vocabulary — one step of its derivation. A
 * stage is not a phase: a module may derive something no phase shows.
 */
export type StageName = string;

// ─────────────────────────────────────────────────────────────────────────────
// What a build takes
// ─────────────────────────────────────────────────────────────────────────────

/**
 * What a build does with a code element its pack leaves untranslated.
 *
 * @remarks
 * `error`, the default, makes it a stage cause at canonicalizing. Under `warn`
 * and `pass-through` the element stays in English, canonicalizing goes on, and
 * the embodiment lists it. How each of those two is shown is the
 * orchestrator's; a build treats them alike.
 */
export type UntranslatedPosture = 'error' | 'warn' | 'pass-through';

/**
 * What `build` takes: the snippet, the pack the module's builds take in the
 * snippet's `hl`, and the untranslated posture.
 *
 * @remarks
 * `pack` is `null` for English, for a module with nothing to translate, and
 * where none could be fetched; it is fetched before the build, never inside
 * it, so the build stays pure. An absent `posture` is `error`. `snippet` is
 * typed as the base snippet, so whatever calls a build without knowing the
 * language can: the module reads its language's own fields off it, a missing
 * one at its default, and the embodiment carries the snippet with those
 * fields resolved. A build is handed only a snippet whose `extension` the
 * module declares.
 */
export type BuildInput = {
	readonly snippet: Snippet;
	readonly pack: Pack | null;
	readonly posture?: UntranslatedPosture;
};

// ─────────────────────────────────────────────────────────────────────────────
// Phases and causes
// ─────────────────────────────────────────────────────────────────────────────

/**
 * One phase as a module declares it — static, the same for every snippet:
 * its name, the label a learner reads, and an authored short label (never a
 * truncation). Both labels are messages of the module's own, or of its
 * language's where several modules share one, and carry no machine
 * vocabulary.
 */
export type PhaseSpec = {
	readonly name: PhaseName;
	readonly label: Message;
	readonly shortLabel: Message;
};

/**
 * One phase as an embodiment carries it: the module's phase spec with its
 * copy resolved in the snippet's human language.
 */
export type Phase = {
	readonly name: PhaseName;
	readonly label: ResolvedMessage;
	readonly shortLabel: ResolvedMessage;
};

/**
 * What a failed stage publishes: the stage that failed, in the module's own
 * vocabulary; the learner-facing `framing` — required, because a stage name
 * is machine vocabulary no surface may draw and the orchestrator has no words
 * of its own for a stage it does not know; and the place, where the machine
 * reports one.
 *
 * @remarks
 * `framing` is a message of the module's own, or of its language's where
 * several modules share one, resolved in the snippet's human language; the
 * machine's own words ride inside it as a `value` slot.
 * `span` indexes the canonical source, in UTF-16 code units, and `written`
 * is the same place in the source as written; a cause with no place has
 * neither.
 */
export type StageCause = {
	readonly stage: StageName;
	readonly framing: ResolvedMessage;
} & (Placed | Unplaced);

/**
 * The embodiment's one value for accessibility: the first phase that needed a
 * failed stage's result, and the cause. Every phase from `from` on is barred
 * with that cause; every phase before it is open. A stage's failure never
 * bars the phase that studies it — the edge falls on the first phase after it
 * that depends on the stage's result. Barring is a suffix by construction:
 * nothing is normalised at intake, and a module orders its phases so that
 * none precedes one it depends on.
 */
export type BarringEdge = {
	readonly from: PhaseName;
	readonly cause: StageCause;
};

/**
 * One code element a build left in English because its pack does not
 * translate it: the feature, and where it stands, in both texts.
 */
export type UntranslatedElement = {
	readonly feature: FeatureId;
} & Placed;

// ─────────────────────────────────────────────────────────────────────────────
// The evaluation
// ─────────────────────────────────────────────────────────────────────────────

/**
 * What an embodiment carries for one evaluator whose applicability accepted
 * the program: the run, closed over the program, not yet started, beside the
 * state a run starts from.
 *
 * @remarks
 * `id` is the evaluator's and `nm` the notional machine it emits, or `null`
 * for one that emits none. `run` answers as the evaluator's `main` does —
 * with its handle, or a refusal as data — and the events its handle delivers,
 * where it streams, and those its result lists, are shown events: labels
 * resolved in the snippet's human language, each span with the same place in
 * the source as written beside it. What the evaluator's handle adds beside
 * the kind's own handle is carried through, and the handle has an iterator
 * exactly where the evaluator's has one.
 * Creation is inert: nothing runs before the handle is first consumed.
 *
 * `initialState` is the state a run of the named machine starts from, derived
 * by the language as it sees fit and moved only by that machine's own
 * functions; it is `null` where `nm` is `null`. A statically built
 * environment may ride it, and the initial state that holds one is still an
 * object nothing in `facts` reaches.
 *
 * `TFilter` is the machine's event-filtering configuration, which the lens
 * that runs the evaluation supplies; an absent one emits everything. The bare
 * `Evaluation` names the shape only: its `run` takes no filter and answers
 * with the settle base. A lens that draws a machine checks `nm` and asserts
 * the evaluation to that machine's filter, events and state: no type ties a
 * machine id to its types.
 */
export type Evaluation<
	TFilter = never,
	THandle extends ExecutionBase<unknown> = ExecutionBase<unknown>,
	TState = unknown,
> = {
	readonly id: EvaluatorId;
	readonly nm: NotionalMachineId | null;
	readonly initialState: TState;
	readonly run: (filter?: TFilter) => THandle | EvaluatorRefusal;
};

/**
 * A listed evaluator whose applicability threw, as the embodiment records
 * it: the evaluator's id, and the message of what it threw.
 *
 * @remarks
 * A build is pure and reports nothing, so a throw it caught is kept as data:
 * the evaluator gets no evaluation, the build settles, and whoever holds the
 * embodiment can show or report the fault. `message` is the thrown error's
 * message, or the thrown value as a string where it is not an error — and a
 * fixed text naming neither where reading either would itself throw, so that
 * recording a fault never throws.
 */
export type EvaluatorFault = {
	readonly evaluator: EvaluatorId;
	readonly message: string;
};

// ─────────────────────────────────────────────────────────────────────────────
// The embodiment
// ─────────────────────────────────────────────────────────────────────────────

/**
 * What a build returns, deep-frozen and branded by the one function every
 * module passes its result through, stopping only at the freeze exceptions
 * the module's documents name.
 *
 * @remarks
 * `snippet` is the snippet as handed, the language's own fields resolved, and
 * `module` the id of the module that built it: an embodiment is
 * self-describing. `canonicalSource` is the program in English and `map` the
 * text map between it and `snippet.source`; where nothing was translated or
 * lowered the two texts are the same and the map is the identity, and where
 * canonicalizing failed `canonicalSource` is the source as written.
 * `entwinement` holds the two indexes over the program's static entities, by
 * id and by canonical offset — the same frozen objects `facts` holds, reached
 * without the guard through the header they share, each with its place in
 * both texts where it has one; a module with nothing to tie publishes both
 * empty. `phases` are the module's, in order, their copy
 * resolved. `barringEdge` is accessibility, as one value or `null` — `null`
 * says every phase is open.
 *
 * `facts` is the module's own truth about the program, `unknown` on the
 * envelope: the orchestrator carries it sealed and never reads it; a consumer
 * opens it only through the module's guard, re-narrowing on every read that
 * crosses a function boundary. `evaluations` holds one entry per evaluator
 * the module lists whose applicability accepted the program — none for one
 * whose applicability rejected it or threw, and none at all where
 * canonicalizing failed, since no evaluator is then asked. `evaluatorFaults`
 * names each listed
 * evaluator whose applicability threw, and is empty for nearly every build.
 * `features` is the program's features list.
 *
 * `pack` and `posture` are the ones the build was handed — `posture` `error`
 * where none was — so that whoever holds an embodiment can build again in the
 * same languages; `untranslated` lists what canonicalizing left in English
 * under `warn` or `pass-through`, and is empty under `error`.
 *
 * No level verdict is here: a build runs no level.
 *
 * A module publishes `Embodiment<ItsFacts, ItsSnippet>`, which is assignable
 * to the bare `Embodiment` — so whatever holds embodiments of several
 * languages types.
 */
export type Embodiment<Facts = unknown, TSnippet extends Snippet = Snippet> = {
	readonly snippet: TSnippet;
	readonly module: ModuleId;
	readonly canonicalSource: string;
	readonly map: TextMap;
	readonly entwinement: Entwinement;
	readonly phases: ReadonlyArray<Phase>;
	readonly barringEdge: BarringEdge | null;
	readonly facts: Facts;
	readonly evaluations: ReadonlyArray<Evaluation>;
	readonly evaluatorFaults: ReadonlyArray<EvaluatorFault>;
	readonly features: Features;
	readonly pack: Pack | null;
	readonly posture: UntranslatedPosture;
	readonly untranslated: ReadonlyArray<UntranslatedElement>;
};

// ─────────────────────────────────────────────────────────────────────────────
// The embodiment module
// ─────────────────────────────────────────────────────────────────────────────

/**
 * What every module directory under `embodiments/` exports: a passive
 * object — data and pure functions, never an actor. The module's public
 * surface is this object, at its directory's `index.ts`, and the files of its
 * `types/`; importing an implementer beside them is outside the contract.
 *
 * @remarks
 * `id` is the path of the module's directory, as {@link ModuleId} says.
 * `names` holds a label and a description for each folder of that path, in
 * path order — one entry per folder, the last the module's own, each folder's
 * declared once and read by the modules beneath it; where a learner reads
 * them is the orchestrator's to state.
 * `language` names the language whose programs the module produces.
 * `evaluators` holds the module's evaluators — the evaluator objects
 * themselves, possibly none — and nothing else is declared of them: their
 * order means nothing, and none is a default. A build asks every one its
 * applicability, so which of them a program carries an evaluation of is
 * known only once that program is built. Whoever holds a module
 * reads each one's `id`, `nm` and `names` off the list. A lens, and whoever
 * else holds the list, runs a listed evaluator only through an evaluation an
 * embodiment carries: only a build makes a program value from a snippet, and
 * only the module's wrapper shows a run's events. A module's own build asks
 * each applicability and closes each evaluation over `main`, through its own
 * imports, and an evaluator may wrap another. The list is typed by the bare `Evaluator`, so
 * the compiler refuses a typed call of an entry's `main` or `applicability`.
 * `extensions` are the file extensions the module reads, at least one: a snippet may be built by a module that
 * declares its extension, and by no other. There is no default module — every
 * module that declares a snippet's extension fits it and builds it, a version
 * or a mode of one extension being another module or a field its language
 * adds to the snippet; what a learner sees of several is decided outside the
 * module, and where none declares it the snippet is not offered. `phases` is the module's
 * static declaration of its whole lifecycle, the same for every snippet, so
 * the lifecycle never changes shape while one module builds what a learner
 * types.
 * `build` returns the embodiment directly or behind a promise — any thenable,
 * which is what `PromiseLike` admits; it never throws, never rejects and
 * always settles — a failure is a stage cause on the embodiment; it may be
 * called again before an earlier call settles, so a module tolerates
 * overlapping builds or serialises them; and it is pure, so the result of a
 * build a later one overtook may be discarded with nothing left behind. `guard` accepts
 * the facts the module's own build produced and rejects every other module's
 * — the property every consumer's narrowing rests on, conformance-tested.
 * The members are readonly function properties, never methods. A module
 * publishing its own facts and snippet types is assignable to the bare
 * `EmbodimentModule`, so whatever holds the modules of several languages
 * types.
 */
export type EmbodimentModule<
	Facts = unknown,
	TSnippet extends Snippet = Snippet,
> = {
	readonly id: ModuleId;
	readonly names: ReadonlyArray<FolderNames>;
	readonly language: LanguageId;
	readonly extensions: ReadonlyArray<FileExtension>;
	readonly evaluators: ReadonlyArray<Evaluator>;
	readonly phases: ReadonlyArray<PhaseSpec>;
	readonly build: (
		input: BuildInput,
	) => Embodiment<Facts, TSnippet> | PromiseLike<Embodiment<Facts, TSnippet>>;
	readonly guard: (facts: unknown) => facts is Facts;
};
