# evaluators

The evaluator kind: strategies that run the learner's program and answer with
data. An evaluator is handed a program value — the canonical source and its
language's own configuration — and an event-filtering configuration, and answers
with a handle that is awaited for the complete result and, where it streams,
iterated for live events, or with a structured refusal. Nothing here throws at
the learner: a program an evaluator cannot serve is refused as data, a program
that fails is an outcome on the result, and a broken machine is a machinery
defect discriminated from the learner's own error.

The package [README](../../README.md) owns the package-level shape; this
document owns the kind contract every evaluator satisfies, the handles
evaluators answer with, and the vocabulary the kind speaks. An evaluator lives
under its programming language, and each evaluator's own directory documents
that evaluator; this document states only what they share.

## What lives here

```text
evaluators/
├── types.ts          the kind contract: Evaluator, the handle base and the
│                     streaming handle, the refusal, the shared vocabulary types
├── machine-twin.md   the machine twin: the handle's consumption surface and the
│                     shared kind signature; evaluation is its black box
└── tests/            the kind's type-contract assertions
```

## The kind contract

An evaluator is an importable object with these members:

```ts
type Evaluator<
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
// ExecutionBase<TResult> = PromiseLike<TResult> & { result; cancel }
// Execution<TEvent, TResult> = AsyncIterable<TEvent> & ExecutionBase<TResult>
```

- **id** — the path of the evaluator's directory under `evaluators/`, its
  folders joined by `:` — its language's folder, then each folder down to its
  own: `minimal:tally`. An evaluator at its language folder's `index.ts` has the
  folder's name alone. Two evaluators have two directories, so no two share an
  id. No test holds an id to its path yet: the evaluator conformance suite,
  written with the execution handle's move to the package's `lib/`, is where
  that check belongs.
- **names** — what a learner reads for each folder of that path, in path order:
  a label and a one-sentence description, each with the catalogs that word it
  ([message](../message/README.md)). The last entry is the evaluator's own
  folder's; a folder above it declares its entry once, and the evaluators
  beneath it read that one. An embodiment module that lists the evaluator holds
  it in its list, which is where the orchestrator reads its names: it imports no
  evaluator. They are worded in the UI's human language, and where a learner
  reads them is the orchestrator's to state. No test holds the count to the id
  yet, as none holds the id to its path. The embodiment conformance suite is to
  hold it for each evaluator a module lists.
- **nm** — the id of the [notional machine](../nm/README.md) whose events its
  runs produce, or `null` for an evaluator whose runs produce no machine's
  events, and whose handle then only settles. It says nothing of how a machine's
  events arrive: whether a handle streams is the evaluator's own (§ The
  handles). Several evaluators may name one machine.
- **applicability** — pure and synchronous over the same program value main
  serves, and it never runs the program; a module that lists the evaluator calls
  it at every build whose canonicalizing succeeded, and carries an evaluation of
  it only where it accepted. It never throws: a throw is a defect of the
  evaluator, which the module that asked it keeps on its embodiment as an
  evaluator fault ([embodiments](../embodiments/README.md)).
- **main** — given the program value and a filtering configuration, returns the
  evaluator's handle — or a structured refusal, never a throw at the learner. A
  typed synchronous boundary throw and creation-error-as-data remain legal
  postures for an evaluator kind to take, settled per evaluator.

The members are declared as readonly function PROPERTIES, and that syntax is
contract, not style: method-shorthand parameters are bivariant in TypeScript,
and under them a misplaced program type is accepted silently.

## What an evaluator receives

- **The program value.** Each programming language declares a **program type**
  in its folder under `evaluators/`: the canonical source and that language's
  own configuration — how a JavaScript program is read, as a script or a module,
  say. An evaluator is generic over it. The kind names no language's program
  type, and no embodiment module's facts: an evaluator imports neither an
  embodiment module nor a lens, and the embodiment module that lists it hands it
  the program value. The kind asks one thing of a program type — that it carries
  the canonical `source`; what else a language's program value carries is that
  language's: its parsed tree, a static failure, a statically built environment,
  where the language has them. An evaluator is handed no embodiment, so what it
  needs of a program's static reading rides the program value. The code that
  makes a program value is the language's too. A language may publish it on a
  public surface of its folder under `evaluators/`, for its embodiment modules'
  builds to call, and a part of it that knows no language may sit on the
  package's `lib/`. Where an event names a static entity of the program, the
  evaluator derives that entity's id from the program value alone, as its
  language's modules derive it at build ([map](../map/README.md)).
- **The event-filtering configuration** — which of its machine's events to emit
  and which to leave out. Its type is the [notional machine](../nm/README.md)'s,
  so every evaluator of one machine takes the same configuration; the lens that
  runs the evaluation supplies it; an absent one emits everything. An evaluator
  honours it where events are produced: an event filtered out is never produced.
- **Nothing else is shared.** A budget, a cap on a run and mocks for a program's
  asks differ per language and per evaluator in both shape and meaning: each is
  the language's own configuration, on its program value, or an option the
  evaluator defines for itself.

Evaluators run on canonical source and are level-blind: no level and no level's
judgement reaches one.

## The caller protocol

The embodiment module that lists an evaluator calls applicability first — at
build, to decide whether the embodiment carries an evaluation of it — and a lens
drives main later, through that evaluation. Every handle answers `await handle`
(or `handle.result`), which drains internally and resolves with the complete
result; a streaming handle also answers `for await`, which pulls events one at a
time.

Creation is inert, and consumption is a closed list of exactly three touches
(two on a settle-only handle, which has no iterator): the first iterator pull,
an `await`/`.then` subscription, or a `.result` property access. The first of
the three starts the run; construction never does. `cancel()` stops the run from
outside the loop — a Stop button needs no iterator — and a cancel before any
consumption settles without spawning anything: the result still fulfills, with
the cancel outcome and no events.

Edge cases every evaluator answers the same way:

- **An iterator created and then abandoned holds the run** — break or cancel is
  the exit; ceasing to pull is not a stop.
- **One handle, both modes in one run** is each evaluator's to specify; the kind
  promises each mode alone.
- **A second iteration of a settled streaming handle is unsupported** — the
  one-shot rule; where the evaluator lists its events on its result, the
  result's `events` array is the record.
- **applicability true, then a refusal at main, is legal** — the answer says
  whether an evaluation is carried, and is no total pre-check; an environment or
  a budget can make a program unservable after it.

## The handles

Three layers, each a widening of the last:

- **The base — `ExecutionBase<TResult>`.** Every handle settles: it is
  awaitable, carries a memoized `result` promise, and cancels. The result ALWAYS
  fulfills — errors, timeouts, and cancellations are data on the result, so no
  consumer writes a rejection path. A handle with an already-determined result
  and no stream satisfies the base trivially. A **settle-only handle** widens
  the base alone: it has no iterator, and whatever its run produced is on its
  result.
- **The streaming handle — `Execution<TEvent, TResult>`.** The base plus
  `AsyncIterable<TEvent>`: live step-through in arrival order. One-shot — a
  settled handle does not replay its events; where the evaluator lists them on
  its result, the result's `events` array is the record. A streaming evaluator
  that names a notional machine binds `TEvent` to that machine's event type.
- **Per-evaluator widenings.** Each evaluator names its own handle as an
  intersection with the base or the streaming handle, adding its eager echoes
  and its own controls. Eager-versus-deferred is per evaluator. What a widening
  adds reaches a lens: the embodiment module that lists the evaluator wraps its
  handle so that its events arrive shown — the ones it delivers, the ones its
  result lists, or both — and carries the additions through as the evaluator
  made them. A handle with nothing to show — an evaluator's that names no
  machine, or a settle-only one whose result has no `events` — is handed on as
  the evaluator made it ([embodiments](../embodiments/README.md#evaluations)).

One rule keeps the three layers coherent: **handle widening is intersection.** A
widened handle never renames what the base provides; it only adds.

**How a run's events arrive is each evaluator's.** An evaluator that names a
machine may stream that machine's events, list them on its result's `events`, or
both. The kind rules none of the three: each evaluator's own README and types
say which, and a lens is written against the evaluators it drives. One thing is
shared, because the wrapping is: the events of a settle-only handle reach a lens
shown only where its result lists them, as its machine's events, under `events`.

Narrowing is not widening: an evaluator serving only part of its language's
programs does not narrow its program type — it accepts the language's program
value and refuses, as data, what it cannot serve. A handle's concrete type is
reached through the evaluator's own types, never through an erased `main`.

Generator surfaces are declared as explicit type aliases — never the TypeScript
lib's `AsyncGenerator` token, which drags in `AsyncDisposable` and a required
`return()` argument.

One execution handle serves every language: the library that builds a handle to
these laws is a member of the package's `lib/`.

## Outcomes, errors, refusals

Three channels, never mixed:

- **Refusal** — main's answer to a program it cannot serve:
  `{ refused: true, reason }`. Two species share the shape: an **environment
  refusal** — the hosting environment cannot run the evaluator — carries one
  shared wording per machinery, so no two evaluators on one machinery drift on
  the sentence; a **program refusal** — this program cannot be served — is in
  the evaluator's own words. The species are distinguishable by wording, not by
  data; the shape carries no field that discriminates them. A configuration the
  machine's `configure` refuses is refused at main with that refusal's reason, a
  third species.
- **Learner outcomes** — the result's `outcome` field. The kind exports six
  values as `EvaluationOutcome` — `'complete'`, `'cancel'`, `'fail'`,
  `'timeout'`, `'iteration-limit'`, `'error'` — and each evaluator declares its
  own outcome union as a subset of it, or a subset widened with values of its
  own, so the shared spellings are compiler-pinned while the vocabulary stays
  open: an evaluator needing a value beyond the six extends the union in its own
  types. Each evaluator states its own `ok` truth table; the tables genuinely
  differ.
- **Machinery defects** — an error kind discriminating a broken machine, or a
  machinery that could not proceed on what it was posed, from a learner error. A
  defect is never disguised as the learner's own error, and a machinery's own
  outcome words are never a result's `outcome`: each evaluator maps that seam.
  The record behind a defect is each evaluator's.

Delivered events are richer than what crosses a worker boundary. Where a run
happens off the main thread, the worker authors clone-safe records, and the
thread may enrich them before yield; enrichment adds fields and never renumbers.
A delivered event may carry a function — a pending interaction's `respond` is
one — while its plain fields stay serializable, so serializing any event or
result stays safe.

## Rules every evaluator obeys

- **Refusal-as-data at main.** A program an evaluator cannot serve gets a
  structured refusal, never a throw at the learner.
- **Level-blind.** No level and no verdict reaches an evaluator: a language
  level is the orchestrator's judgement over an embodiment. An evaluator may
  bound its own applicability to what a level admits; it says so in its own
  documents, and states the bound over the program, never by reading a level.
- **Language-bound, module-blind.** An evaluator belongs to one programming
  language and imports neither that language's embodiment modules nor any lens.
  It may wrap another evaluator, of its language or of another, importing it by
  its public surface and consuming its events — never a shelf inside another
  language.
- **Instrumentation is assumed sound.** An evaluator's author carries the
  guarantee that instrumentation introduces no errors of its own; no contract
  surface reports an instrumentation defect, and when the premise is violated
  the failure presents as the learner's own — the cost is stated, not hidden. An
  evaluator may narrow that in its own documents where it cannot fill a
  learner-facing arm honestly.
- **Creation inert.** No learner code executes and nothing spawns before first
  consumption (the closed three-touch list in § The caller protocol).
  Evaluator-owned eager derivation at creation — echo fields, capability
  probing, parsing, instrumentation — is expressly permitted; inert bounds the
  RUN, not the evaluator's own preparation.
- **The result never rejects.** Every path fulfills with data.
- **Classification happens at the evaluator's seam.** An evaluator validates its
  own mock answers and classifies its own failures before its machinery can
  mislabel them as machinery defects.
- **Order is authoritative where the run happens.** Step numbers and event order
  are minted there; nothing downstream renumbers.
- **Filtering happens where events are produced.** A filtered-out event is never
  produced; nothing is emitted and then discarded.
- **A run's places ride its events.** A place in the program — a span — reaches
  a consumer only on the event stream and on the result's `events`. What an
  evaluator adds to its own handle, and every other member of its result, names
  no place: an event is given its place in what the learner wrote on its way to
  a lens ([map](../map/README.md)), and nothing else of a run is.
- **Widenings are intersections**, and narrowing routes to refusal.

## Glossary — the kind's terms

The package glossary owns the shared meanings; these entries add the mechanics
this kind owns, and resolve its homonyms.

- **evaluator** — one strategy object satisfying the kind contract:
  `{ id, names, nm, applicability, main }`.
- **evaluator id** — the id an evaluator declares: the path of its directory
  under `evaluators/`, its folders joined by `:`.
- **the kind** — this shared contract. Distinct from the `kind` discriminant an
  event or an error taxonomy carries.
- **program type / program value** — the type a programming language declares
  for what its evaluators receive, and one value of it: the canonical source,
  that language's own configuration, and whatever else the language carries on
  it.
- **event-filtering configuration** — which of a notional machine's events an
  evaluator emits; typed by the machine, supplied by the lens that runs the
  evaluation.
- **machinery** — the run's infrastructure (a worker, a transport, an engine) as
  distinct from the learner's program; a machinery failure is a defect, never a
  learner error.
- **evaluate / evaluation** — this kind's verb: to run the learner's program. An
  **evaluation** is also what an embodiment carries for one accepted evaluator —
  the run, closed over the program, not yet started.
- **handle** — main's answer: the base (`ExecutionBase`) or a widening of it.
- **streaming handle** — `Execution<TEvent, TResult>`: the base plus
  `AsyncIterable`.
- **settle-only handle** — a handle that widens the base alone: awaited, never
  iterated; where its run has events, they are on its result.
- **refusal** — the kind's refusal-as-data shape: returned by main instead of a
  handle. Its two species: the **environment refusal** (the machinery's
  prerequisites are absent) and the **program refusal** (this program cannot be
  served — the evaluator's own words).
- **inert** — the creation guarantee: no learner code, nothing spawned, before
  first consumption. Not a ban on evaluator-owned eager derivation.
- **consumption** — the closed trigger list that starts a run: the first
  iterator pull, an `await`/`.then` subscription, or a `.result` property
  access.
- **outcome** — the result field naming how the run ended; `EvaluationOutcome`
  carries six values, and each evaluator's union is a subset or a declared
  extension.
- **ok** — the result's boolean summary; its truth table is per evaluator. Not a
  "verdict" — that word is the package's, for a level's answer.
- **result** — the complete record a handle resolves with: outcome, ok, echoes,
  and the run's events where the evaluator lists them there. Always fulfills.
- **echo** — an input or a derivation repeated on the handle or the result, so a
  consumer holding the answer needs no other reference.
- **settling** — the moment a run ends and the result fulfills.
- **seam** — a boundary where one layer's vocabulary is mapped into another's: a
  machinery's settlement into an evaluator's outcome, a worker record into a
  delivered event, an ask into a mock answer.
- **cancel** — the consumer stop: `'cancel'` as an outcome value.
- **fail** — the mid-stream stop `fail()`, with a reason — a per-evaluator
  widening, never on the base; the `'fail'` outcome is shared vocabulary.
- **pending interaction** — the protocol for an ask nobody answered: the event
  carries `respond`; resume rides the event, never the iterator; answering twice
  is inert; answering after teardown is a no-op. The type is generic —
  `PendingInteraction<TRequest, TAnswer>`, `unknown` defaults — so a carrying
  evaluator binds its real shapes instead of inheriting an `unknown`-parameter
  ceiling.
- **machinery defect** — the error kind for a broken machine, or for a machinery
  that could not proceed on what it was posed, discriminated from learner
  errors; its record shape is per evaluator.
- **event** — one moment of a run: delivered by a streaming handle, listed on a
  result's `events`, or both; for an evaluator that names a notional machine,
  one of that machine's events.
- **enrichment** — a step between a worker's record and the yielded event that
  adds fields and never renumbers.
- **widening** — a per-evaluator extension of the base or the streaming handle,
  by intersection.

## Navigation

- Package root: [`../../README.md`](../../README.md)
- Architecture and decisions: [`DOCS.md`](./DOCS.md)
- The machine twin: [`machine-twin.md`](./machine-twin.md) — the handle's
  consumption surface and the shared kind signature; how code is actually
  evaluated is its black box, and each evaluator's own machine twin opens it
- The contract in types: [`types.ts`](./types.ts) — `Evaluator`, `EvaluatorId`,
  `ExecutionBase`, `Execution`, `EvaluationOutcome`, `EvaluatorRefusal`,
  `PendingInteraction`
- What an evaluator emits: [`../nm/`](../nm/README.md). What lists it:
  [`../embodiments/`](../embodiments/README.md)
