// cspell:ignore scm

/**
 * The embody spine's contract: the snippet a module opts in on, the module
 * every language directory exports, the embodiment a build returns, and the
 * two applicabilities. README.md carries the domain model, the join contract
 * and the glossary; DOCS.md carries the architectural sketch this file locks.
 *
 * This file imports nothing: no parser, no component library, no editor type
 * crosses the spine. A language's own shapes live in its module's `types.ts`
 * (`js/types.ts` is the JavaScript module's), and reach a consumer only
 * through that module's guard.
 */

// ─────────────────────────────────────────────────────────────────────────────
// Names
// ─────────────────────────────────────────────────────────────────────────────

/**
 * The id string of a registered language — `js`, `scm` — as a snippet lists
 * it. The registered record (id, label, grammar key) and its table are the
 * orchestrator's; the spine carries the id alone, and no module declares
 * which ids it serves (human ruling 2026-09-17: language is a matter for a
 * module's applicability and its guard).
 */
export type LanguageId = string;

/**
 * A goal name a module publishes: a language-owned axis of how the program
 * is read. The JavaScript module's goals are `module` and `script`.
 */
export type Goal = string;

/**
 * A phase name in a module's own vocabulary. `source` is the orchestrator's
 * station and no module publishes it; names are scoped to the active module.
 */
export type PhaseName = string;

/**
 * A stage name in a module's own vocabulary — one step of its derivation. A
 * stage is not a phase: a module may derive something no phase shows (human
 * ruling 2026-09-17).
 */
export type StageName = string;

// ─────────────────────────────────────────────────────────────────────────────
// The snippet
// ─────────────────────────────────────────────────────────────────────────────

/**
 * The raw program passed in for study, as every module's applicability reads
 * it: `lang` where a language is listed — the orchestrator never invents one,
 * and every module's applicability runs whatever `lang` is (human ruling
 * 2026-09-17) — and `goal` as listed, unresolved. An applicability does not
 * depend on `goal`: at this position it may name another module's goal, or
 * nothing.
 *
 * `goal` admits an explicit `undefined` so that a resolved snippet, whose
 * `goal` key is always present, is assignable here.
 */
export type Snippet = {
	readonly source: string;
	readonly lang?: LanguageId;
	readonly goal?: Goal | undefined;
};

/**
 * The snippet with its goal decided against the chosen module's goals: what
 * `build` receives, and what a consumer receives beside an active embodiment.
 * The key is always present — that presence is what "decided" means — and
 * `undefined` says the language has no goal axis. Resolved once per settle,
 * after the module is chosen: a stated goal the module publishes stands, an
 * absent or unpublished one resolves to the module's default. A resolved
 * snippet is a snippet; a snippet is not a resolved one.
 */
export type ResolvedSnippet = {
	readonly source: string;
	readonly lang?: LanguageId;
	readonly goal: Goal | undefined;
};

// ─────────────────────────────────────────────────────────────────────────────
// Phases and causes
// ─────────────────────────────────────────────────────────────────────────────

/**
 * One phase as a module declares it — static, the same for every snippet:
 * its name, the label a learner reads, and an authored short label (never a
 * truncation). Both labels are learner copy and carry no machine vocabulary
 * (README § The join contract, clause 8).
 */
export type PhaseSpec = {
	readonly name: PhaseName;
	readonly label: string;
	readonly shortLabel: string;
};

/**
 * A place in the source as the machine reports it — plain fields, never a
 * parser's own position object.
 */
export type SourcePosition = {
	readonly line: number;
	readonly column: number;
};

/**
 * What a failed stage publishes: the stage that failed, in the module's own
 * vocabulary; the learner-facing `framing` the module authors around the
 * machine's words — required, because a stage name is machine vocabulary no
 * surface may draw and the orchestrator has no words of its own for a stage
 * it does not know (human ruling 2026-09-17); the machine's `message`,
 * verbatim; and the place, where the machine reports one — `offset` in
 * UTF-16 code units, the package's one span currency.
 */
export type StageCause = {
	readonly stage: StageName;
	readonly framing: string;
	readonly message: string;
	readonly offset?: number;
	readonly position?: SourcePosition;
};

/**
 * The embodiment's one value for accessibility (human ruling 2026-09-17):
 * the first phase that needed a failed stage's result, and the cause. Every
 * phase from `from` on is barred with that cause; every phase before it is
 * open. A stage's failure never bars the phase that studies it — the edge
 * falls on the first phase after it that depends on the stage's result.
 * Barring is a suffix by construction: nothing is normalised at intake, and
 * a module orders its phases so that none precedes one it depends on.
 */
export type BarringEdge = {
	readonly from: PhaseName;
	readonly cause: StageCause;
};

// ─────────────────────────────────────────────────────────────────────────────
// The embodiment
// ─────────────────────────────────────────────────────────────────────────────

/**
 * What a build returns, deep-frozen by the module that built it (human
 * ruling 2026-09-17: the builder freezes what it built, stopping only at the
 * freeze exceptions its documents name).
 *
 * @remarks
 * Two members and nothing else. `barringEdge` is accessibility, as one value
 * or `null` — `null` says every phase is open. `facts` is the module's own
 * truth about the program, `unknown` on the envelope: the orchestrator routes
 * it sealed and never reads it; a consumer opens it only through the module's
 * guard, re-narrowing on every read that crosses a function boundary. A
 * module publishes `Embodiment<ItsFacts>`, which is assignable to the bare
 * `Embodiment` — so a heterogeneous roster types.
 */
export type Embodiment<Facts = unknown> = {
	readonly barringEdge: BarringEdge | null;
	readonly facts: Facts;
};

// ─────────────────────────────────────────────────────────────────────────────
// The two applicabilities
// ─────────────────────────────────────────────────────────────────────────────

/**
 * A module's opt-in: cheap, synchronous, never a parse, over the snippet
 * alone. Reading only the snippet is a conformance obligation, not a type
 * fact — the type system admits a second optional parameter and refuses only
 * a required one (human ruling 2026-09-17: two applicability types, one per
 * stage).
 */
export type SnippetApplicability = (snippet: Snippet) => boolean;

/**
 * A consumer's opt-in — a lens's, an evaluator's, a language level's — over
 * the snippet and the active embodiment where one was built. A snippet-only
 * applicability is assignable here, so a language-blind consumer keeps the
 * narrower form and serves every language. One limit the type cannot state:
 * beside an embodiment the snippet handed over is the resolved one, and no
 * overload ties the two parameters together — a consumer that reads `goal`
 * beside an embodiment may rely on it being decided, and the type says only
 * that a snippet arrived.
 */
export type Applicability = (
	snippet: Snippet,
	embodiment?: Embodiment,
) => boolean;

// ─────────────────────────────────────────────────────────────────────────────
// The embodiment module
// ─────────────────────────────────────────────────────────────────────────────

/**
 * What every language directory exports: a passive object — data and pure
 * functions, never an actor. The module's public surface is this object and
 * the module's own `types.ts`; importing an implementer beside them is
 * outside the contract.
 *
 * @remarks
 * `phases` is the module's static declaration, the same for every snippet,
 * so the rail never changes shape while a learner types in one language.
 * `goals` is optional; where present it holds at least one name and the
 * first is the default. `build` returns the embodiment directly or behind a
 * promise — any thenable, which is what `PromiseLike` admits (human ruling
 * 2026-09-17: a build may be asynchronous); it never
 * throws, never rejects and always settles — a failure is a stage cause on
 * the embodiment; it may be called again for a later settle before an
 * earlier call settles, so a module tolerates overlapping builds or
 * serialises them; and it is pure, so the orchestrator may discard a
 * superseded settle's result with nothing left behind. `guard` is required
 * (human ruling
 * 2026-09-17): it accepts the facts the module's own build produced and
 * rejects every other module's — the property every consumer's narrowing
 * rests on, conformance-tested. The members are readonly function
 * properties, never methods, so parameter variance keeps the roster
 * assignability signal the evaluators' contract established.
 */
export type EmbodimentModule<Facts = unknown> = {
	readonly id: string;
	readonly label: string;
	readonly phases: ReadonlyArray<PhaseSpec>;
	readonly goals?: readonly [Goal, ...Goal[]];
	readonly applicability: SnippetApplicability;
	readonly build: (
		snippet: ResolvedSnippet,
	) => Embodiment<Facts> | PromiseLike<Embodiment<Facts>>;
	readonly guard: (facts: unknown) => facts is Facts;
};
