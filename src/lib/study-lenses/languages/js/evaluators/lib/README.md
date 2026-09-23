# languages/js/evaluators/lib

The shelf the JavaScript evaluators build on — anything well-abstracted and
potentially usable by an evaluator of this language belongs here, whether one
evaluator consumes it today or several do (human ruling 2026-09-05, widening the
earlier shared-by-more-than-one rule: "just let me put things that can be
well-abstracted and potentially useable into lib/"). Consumption follows the
same admission logic: today's consumers are `run/` and `intercept/` beside this
shelf, and a consumer arriving from beyond the language is not a violation but
the hoisting trigger — the member moves to the package's
[`lib/`](../../../../lib/README.md), it is not imported across the boundary in
place. The human put that question to two members once — "could these ever be
used by other language evaluators?" (2026-09-21) — the measured answer was yes,
and they moved up; `execution-handle/` and `environment-refusal/` came back to
this shelf on 2026-09-23, where their only importers are (their trip up to the
package's `lib/` and back is ledgered under rows 90 and 158 in
`.planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md`), and move
up again the day a second language's evaluators import them. The admission rule
of 2026-09-05 stands beside the package's shelf rule, **up-or-across** (human
rulings 2026-09-23), which lets a member sit higher than its importers need and
does not require it. Since 2026-09-23 the consumer from beyond the language that
hoists is a second language's; the orchestrator or a contract importing from
here would be a dated edge to retire (the package glossary's **up-or-across**).

Modules here are free to import, going up, the package's shared
[`lib/`](../../../../lib/README.md) leaves and into the language's own
[`../../lib/`](../../README.md). Type imports follow the same arrow: a module
here may import types from the leaves it consumes (and re-export them through
its own boundary), and may import the kind's contract types from
[`../../../../contracts/evaluators/types.ts`](../../../../contracts/evaluators/types.ts)
— the contract never imports from a shelf, so contract and construction cannot
cycle. A published `types.ts` here re-declares the engine shapes it must speak,
STRUCTURALLY, pinned by a compile-time probe in its tests — so the exported
types carry no engine dependency — while implementation modules at the engine
seam import the engine's types directly. That is the deprecated region's
measured practice, carried pending a home in the contract's DOCS: its README
states the mirror half for published surfaces
([`../../../../evaluators-deprecated/README.md`](../../../../evaluators-deprecated/README.md)
§ Anatomy of an evaluator — the quarry is ruled deleted, 2026-09-21, and the
citation becomes a `git show 3beb7732:` reference when that lands), and its seam
modules import the engine's contract types directly — nine names from
`languages/js/lib/engine/types.ts`, in `run/` and `intercept/` only; the
deprecated region's own `lib/` imported none, which the rule explained (it
published types and had no engine seam). This shelf does not fit that shape:
`guarded-worker-base/types.ts` imports `HaltPhase` and `SerializeHalt` from the
engine directly, and `step-instrumentation`'s sandbox driver and worker setup
import engine types at their seam [measured at the authored follow-up,
2026-09-22]. Whether `guarded-worker-base`'s `types.ts` is a published surface
the structural rule binds, or an engine-seam module the rule exempts, is U4's to
settle when it locks the kind's `types.ts` (ledger row 135); until then the rule
above is the carried practice, and this sentence is the measured exception.

- [`guarded-worker-base/`](./guarded-worker-base/README.md) — the guarded
  engine-backed evaluators' shared worker-setup opening: the iteration guard's
  helpers and the halt author answered together, so the two units' authors
  cannot drift.
- [`iteration-guard/`](./iteration-guard/README.md) — the engine-backed
  evaluators' shared iteration-guard semantics: the spliced guard/reset call
  text, the worker-side counter helpers behind it, and structural classification
  of the guard's marked throw; built on the language's `loop-guard` leaf.
- [`step-instrumentation/`](./step-instrumentation/README.md) — the
  instrumentation toolkit that makes a program report its own execution as typed
  semantic trace events: the Babel transform, the collector, and the value
  machinery (the adapted TypeScript port of the klve tracer core, speaking the
  semantics tracer's event/config surface; host-agnostic — a future tracer
  evaluator hosts it on the engine).

Two members both evaluators share, on this shelf where their importers are:

- [`environment-refusal/`](./environment-refusal/README.md) — the engine-backed
  evaluators' shared environment refusal: the machinery's two prerequisites
  (`Worker`, `SharedArrayBuffer`) read and worded once, so no two evaluators
  drift on the sentence; host capabilities any worker-hosted evaluator of any
  language needs.
- [`execution-handle/`](./execution-handle/README.md) — the execution-handle
  library: the factory that constructs the evaluator kind's handles, so the
  consumption laws every evaluator promises (inert creation, ignition, a
  memoized result, cancel, streaming) are built once and obeyed structurally; it
  imports only the kind contract's types.

## Navigation

- Parent: [`../README.md`](../README.md) — the JavaScript evaluators.
- Siblings: [`../run/`](../run/README.md),
  [`../intercept/`](../intercept/README.md).
- Language: [`../../README.md`](../../README.md).
- Contract:
  [`../../../../contracts/evaluators/README.md`](../../../../contracts/evaluators/README.md).
