# Session mode — a REPL as an orchestrator mode (future idea, not a contract)

**Status:** a design sketch from a discussion on 2026-09-22. Nothing here is
ruled; nothing here binds a unit. It is kept so the idea survives the session
that produced it and so the units it would touch (U0's package sketch, U4's
evaluator contract, U6's orchestrator) can cite it when the question comes up.
The words below are the package glossary's; two it lacks — **transcript** and
**state** — are proposed at the end.

## The problem

The model has one invariant at its centre: one settle, one embodiment, frozen.
Lenses are pure reads of frozen data; nothing an excursion starts outlives its
mount. A REPL breaks that by construction — the environment lives _between_
entries, and each entry is evaluated _in_ the state the previous one left. So a
REPL is not a view of a program; it is a **sequence of programs**, each embodied
against inherited state. The unit that is re-embodied is the entry, not the
session.

## The proposal: an orchestrator mode, not a living embodiment

Two modes of the orchestrator, sharing every contract:

- **program mode** (today): `settle → build → route`; the builder receives the
  resolved snippet alone; nothing survives the excursion.
- **session mode**:
  `entry n → build(entry n, state n−1) → route → evaluate → transcript n + state n`.
  The orchestrator renders the transcript, appends the pair
  `(entry n, transcript n)` to the session's history, and holds `state n`,
  frozen, until the next entry — never reading it, merging it or mutating it. It
  carries it, sealed, from the evaluator that produced it to the builder that
  knows how to open it: the courier model applied in time instead of in space.

Program mode is session mode with one entry and an empty prior. Each entry's
lifecycle stays honest —
`source → tokens → ast → environment updates → merge(prior, updates) → evaluation`
— and the `environment` phase shows the names _this entry_ brings into being,
against the names it inherited.

## Two outputs of a turn, kept apart

A REPL turn produces two things with different owners and lifetimes:

- **The transcript** — what the turn _rendered_: the events the evaluator
  already emits per audience (console for the developer, dialogs for the
  learner-as-user) **plus the completion value of the entry**, what a browser
  console shows as `< 42`. The completion value is one more event in the
  existing stream, addressed to the fourth audience, **the reader** — the
  audience the glossary names and nothing exercises today. It is _rendered_, per
  audience, refusal-as-data for what cannot be rendered; it is never serialised
  in order to be shown.
- **The state** — what the turn _left_: opaque, frozen, produced by the
  language's own module, carried by the orchestrator to the next build, opened
  only by the module's guard. Never displayed.

Conflating the two is the trap: serialising a closure or a cycle just to print
it. Printing is a render; carrying is a codec. Only the second needs one.

## The history is the orchestrator's, and it is a fold

`state 0 = ∅; state n = the snapshot the evaluator returns after entry n`. The
history of entries is the ground truth; every `state n` and every `transcript n`
is a recomputable cache — replay the entries and both come back. Undo, reset,
replay and "load the buffer, then talk to it" are orchestrator operations over a
list of snippets, not features of any language. The history is session memory of
the same kind as the session choices the orchestrator already keeps, and it dies
with the mount as they do (today's "no session choice persists beyond the
session"). A language module never sees the history — it sees one entry and one
prior. No language implements a REPL; each implements a **merge** (in its
builder) and a **snapshot** (in its evaluator).

## What each contract would gain (all additive)

- **Evaluator contract (U4):** the result gains two things — `state`, opaque and
  frozen, for the next build (refusal-as-data for what cannot be serialised:
  closures, cycles — the cyclic codec the engine's types name and whose
  implementation throws today); and the entry's completion value as one more
  event in the existing stream, audience _reader_, rendered like the rest.
- **Embodiment contract (U0/U1's reshape):** `build(resolved snippet, prior?)`,
  where `prior` is the same opaque type as `state`, opened by the module's
  guard. A module that ignores `prior` is still conformant; a snippet without
  one is today's case. The glossary sentence "built from a program's snippet"
  becomes "from a snippet and, in a session, the state the previous entry left".
- **Orchestrator (U6):** the mode itself; the pending state between
  `evaluate(n)` and `build(n+1)`; the entry/transcript history and its
  rendering; and the surface — a REPL wants the editor _and_ the REPL visible,
  with the buffer as the realm's initial state, which today's "the editor is
  absent during any excursion" forbids. That is an orchestrator decision.

## Where the model bends, named so it is not rediscovered

1. **Sequencing enters the courier.** Today a settle's build result is
   disposable if superseded, and consumers' order is irrelevant. In session mode
   `build(n+1)` waits on `evaluate(n)` — an order the model does not have. It is
   the long form of the pending state the async-build ruling (2026-09-17)
   already assigned to unit 6.
2. **"Evaluation-phase lenses drive evaluators" becomes partial.** In session
   mode the orchestrator drives the evaluator, because it needs the `state`; the
   lens watches. An evaluator-contract change, to be named at U4, not slipped
   in.
3. **`state` and `facts` are two opaques of one language — keep them two.**
   `facts` is what the build knows from the text (pure, possibly sync); `state`
   is what evaluation left (async, refusable). Two members, one guard with two
   branches or two guards — the module's data twin decides (identity, holder,
   lifetime, ground vs cache: exactly what `data-model.md` exists for; this
   would be the first real `data` twin).
4. **Static environment ≠ runtime environment.** The merge of environment
   _updates_ gives the declarative environment (names, bindings); the _values_
   come from execution, and execution mutates (`set!`, `x = x + 1`). Three
   stages, each its own increment: (i) static merge only, the evaluator keeping
   a live realm beside it — and since the completion value is a render, not a
   carried value, this stage already gives a usable REPL with `< 42` on every
   line; exact for Scheme without mutation (SICP ch. 1–2); (ii) the evaluator's
   snapshot enters the merge — codec and sequencing costs land here; (iii)
   replay from history — reset and undo for free. Stage (ii) is where the
   substitution model visibly stops sufficing — a teaching instrument, not just
   a feature.

## Where it sits in the tree

A REPL is entirely language-bound (its evaluator, its prompt, its multi-line
entry rule — for Scheme the reader decides whether an entry is complete, so the
`scm` module's skimmer serves before evaluation). So
`languages/<id>/evaluators/repl/` with its lens surface beside it. What the
REPLs share — the entry/transcript history, the input surface, per-audience
rendering — is generic: the orchestrator's or `lib/`'s, never a language's.
Session mode also ties one module to both ends (its build consumes what its
evaluator produced), an argument for keeping a language's embody and evaluators
under one directory.

## Two words the glossary would need

- **transcript** — what one turn of a session rendered, per audience: the
  evaluator's events and the entry's completion value, the latter addressed to
  the reader. Cache, recomputable by replaying the entry.
- **state** — what one turn of a session left: the language module's own frozen,
  opaque account of the realm after the entry, carried sealed to the next build
  and opened only by the module's guard. Cache, recomputable by replaying the
  history; never rendered.

## When

After U0 and the DAG lock, as a design unit of its own, opened at Phase 0 with
the twin ask answered `data`. Not before: it reshapes `contracts/`, and the
embody contract landed at unit 1.
