import type StreamingSource from '../lib/execution-handle/types/streaming-source.js';

import type ResolvedSubstitutionOptions from './types/resolved-substitution-options.js';
import type RunBounds from './types/run-bounds.js';
import type SubstitutionEvent from './types/substitution-event.js';
import type SubstitutionResult from './types/substitution-result.js';
import type SubstitutionSpec from './types/substitution-spec.js';

/**
 * The run behind a substitution handle: the machine stepped, its steps gated
 * into events, within the budget and the cap.
 *
 * @remarks
 * Building the source runs nothing: it holds the spec, the options and the
 * bounds. `start(mode)` notes when the run began; the run itself is the
 * `events` iterator — it steps only while it is pulled, and the same run
 * serves both modes, so `mode` changes nothing a consumer sees. `result`
 * fulfills once the run has ended: on its own ending, once every emitted
 * event was pulled; on a `stop()`, at once (below).
 *
 * **The loop.** From `loadProgram(spec.read.datums)`, the run repeats: if
 * `stop()` was called, it ends as `'cancel'`; otherwise it takes one
 * machine step ([`../../lib/substituting/step.ts`](../../lib/substituting/step.ts)),
 * counts it, and emits its event if the event's gate is on. Then a step whose
 * outcome is `done`, `model-break` or `error` ends the run with that outcome
 * (`done` is `'complete'`); otherwise the run ends as `'iteration-limit'` once
 * the steps taken reach `bounds.steps`, or as `'timeout'` once the wall-clock
 * time since `start` reaches `bounds.seconds`; otherwise it goes on. Every
 * step counts toward the cap, emitted or not, the ending step included: `5`
 * takes three — `form`, `value`, `done` — so it completes under a cap of 3 and
 * ends as `'iteration-limit'` under a cap of 2.
 *
 * **Yielding.** After every 100 steps the run gives the event loop a turn,
 * through a message channel, not a zero timer
 * ([`DOCS.md`](./DOCS.md) § Structural constraints), so a timer or a click
 * handler runs while a long run is drained and a `stop()` it makes is seen
 * at the next step. The run holds no channel, timer or listener once it has
 * ended.
 *
 * **The events**, one per step outcome whose gate is on — `form`, `define`,
 * `value`, `modelBreak`, `error`, and `rewrite` by its rule's own gate — each
 * frozen, built only when its gate is on, and stamped with `step`: its place
 * among the events emitted, from 1, without gaps. Text is written by
 * [`../../lib/substituting/write-term.ts`](../../lib/substituting/write-term.ts)
 * over the run's heap; a value's text is the value written as a whole term,
 * so it is never quoted. The fields, by the step outcome:
 *
 * - **form** → `form`: `formIndex` the state's, `expression` the outcome's,
 *   `text` the expression's.
 * - **rewrite** → `rewrite`: `rule`, `path`, `before` and `after` the
 *   rewrite's; `beforeText` and `afterText` their texts, each written as a
 *   whole term — so a quotation's after-text is bare, `(1 2)`, where the same
 *   list inside the whole expression is `'(1 2)`; `expression` the state's
 *   current expression after the step; `depth` the number of combinations
 *   on the path from the root to the redex, the redex excluded. A
 *   combination is a form standing where an expression stands whose first
 *   item is not the name of a special form (`define`, `lambda`, `if`,
 *   `cond`, `and`, `or`, `let`, `begin`, `quote`, `set!`, `delay`,
 *   `cons-stream`). A special form's own parts that are not expressions — a
 *   `cond` clause, a `let`'s binding list and each binding — are never
 *   combinations, whatever they hold. A redex at the root has depth 0; in
 *   `(* 2 (+ 1 1))` the redex `(+ 1 1)` has depth 1; in `(if (= 1 1) 2 3)`,
 *   `(cond ((= 1 1) 2))` and `(let ((x (+ 1 2))) x)` the redex has depth 0.
 * - **define** → `define`: `name`, `value`, and the value's `text`.
 * - **value** → `value`: `formIndex` the state's, `value`, and its `text`.
 * - **model-break** → `modelBreak`: `cause`.
 * - **error** → `error`: `failure`, the step's own object.
 * - **done** → no event.
 *
 * `datumPath` is the source datum the event is about: for `form`, `define`
 * and `value`, the top-level form's, `$.<formIndex>`; for `rewrite`, the
 * redex's own origin, `before.origin`; for `modelBreak`, the outcome's
 * `origin`; for `error`, the failure's `origin`. `span` is
 * `spec.read.byPath[datumPath]`, and both are `null` together where the
 * origin is `null`. The machine gives every term it makes the origin of the
 * redex it came from — a `begin` a compound rewrite made stands at the
 * call's datum, a computed value at its redex's — so over the reader's datums
 * no event's path is `null`: only the `begin` head name a rule makes has
 * none, and it is never a redex. A non-null path the reader holds no span
 * for is a defect of the machine (below), never answered with a default
 * span.
 *
 * **The result**, frozen, as the run ended:
 *
 * - `outcome` and `ok` — `ok` true exactly for `'complete'`.
 * - `events` — every event emitted, in order: the same objects the iterator
 *   gave.
 * - `stepsTaken` — the machine steps taken: the steps `step()` returned
 *   from — a step that throws is not counted; one whose event could not be
 *   built is.
 * - `value` and `text` — on `'complete'` only, the last top-level form's
 *   value and its text; `null` both when the last form was a definition,
 *   when the program has no forms, and on every other outcome.
 * - `error` — on `'error'`: the step's failure, the same object; or, for a
 *   defect, `{ kind: 'defect', message }`. Otherwise `null`.
 * - `modelBreak` — on `'model-break'`: `{ cause, datumPath }`, the outcome's
 *   cause and origin. Otherwise `null`.
 * - `heap` — the run's heap as it ended, the very array its states share
 *   (never frozen: the one mutable store).
 *
 * **A defect.** A throw from the machine — `step` given a state it was not
 * built for, a datum the reader does not produce, or a span the reader does
 * not hold — is caught once, at the run, and ends it as `'error'` with
 * `{ kind: 'defect', message }`, the thrown error's message. No `error` event
 * is emitted for a defect, whatever the gate: the event's failure is the
 * learner's, and a defect is the machine's.
 *
 * **The source's own settles.** `inertCancelResult()` — the run never
 * started — is outcome `'cancel'`, `ok` false, no events, `stepsTaken` 0,
 * every other field `null` but `heap`, a new empty array. `sourceDefectResult(cause)`
 * is outcome `'error'` with `{ kind: 'defect', message }`, the cause's
 * `message` when it is an `Error` and `String(cause)` otherwise, and the
 * events emitted and the steps taken so far.
 *
 * **Stopping.** `stop()` ends the run as `'cancel'` without waiting for a
 * pull. Made while the run is between steps — before its first, or while an
 * emitted event waits to be pulled — it fulfills `result` at once, with the
 * events emitted and the steps taken so far, and the iterator's next pull
 * answers done. Made while the run gives the event loop a turn, it is seen
 * at the next step. The handle's `cancel` and a `for await` loop's `break`
 * pull no further ([`../lib/execution-handle/create-execution.ts`](../lib/execution-handle/create-execution.ts)),
 * so a stop that waited for a pull would never settle. `stop()` before the
 * run's first step ends it having taken none; `stop()` after the run ended
 * changes nothing.
 *
 * The spec, the options and the bounds are read, never changed.
 */
export default function createSource(
	_spec: SubstitutionSpec,
	_options: ResolvedSubstitutionOptions,
	_bounds: RunBounds,
): StreamingSource<SubstitutionEvent, SubstitutionResult> {
	throw new Error('not implemented — its slice writes the rules and tests');
}
