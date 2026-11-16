import type StreamingSource from '../lib/execution-handle/types/streaming-source.js';

import type EnvironmentEvent from './types/environment-event.js';
import type EnvironmentResult from './types/environment-result.js';
import type EnvironmentSpec from './types/environment-spec.js';
import type ResolvedEnvironmentOptions from './types/resolved-environment-options.js';
import type RunBounds from './types/run-bounds.js';

/**
 * The run behind an environment handle: the machine stepped, its moments
 * gated into events, within the budget and the cap.
 *
 * @remarks
 * Building the source runs nothing: it loads the program
 * ([`../../lib/framing/load-program.ts`](../../lib/framing/load-program.ts))
 * and holds the spec, the options and the bounds. `start(mode)` notes when the
 * run began; the run itself is the `events` iterator — it steps only while it
 * is pulled, and the same run serves both modes, so `mode` changes nothing a
 * consumer sees. `result` fulfills once the run has ended: on its own ending,
 * once every emitted event was pulled; on a `stop()`, at once (below).
 *
 * **The loop.** From the loaded state, the run repeats: if `stop()` was
 * called, it ends as `'cancel'`; otherwise it takes one machine step
 * ([`../../lib/framing/step.ts`](../../lib/framing/step.ts)), counts it, and
 * emits its event if the event's gate is on. Then a step whose outcome is
 * `done` or `error` ends the run with that outcome (`done` is `'complete'`);
 * otherwise the run ends as `'iteration-limit'` once the steps taken reach
 * `bounds.steps`, or as `'timeout'` once the run's own time reaches
 * `bounds.seconds`; otherwise it goes on with the outcome's state. **The run's
 * own time** is the wall-clock time it spends stepping, summed over its
 * stretches: the first from `start` until it hands back its first event or
 * ends, each later one from the pull that resumes it until it hands back its
 * next event or ends, turns it gives the event loop included. The time an
 * emitted event waits to be pulled is not counted, so a run stepped by hand,
 * one pull per click, times out only once its own steps have taken
 * `bounds.seconds`; a run drained without pause, as a batch run is, counts
 * nearly all the time since `start`. Every step counts toward the cap,
 * emitted or not, a `move` and the ending step included: `5` takes four —
 * its `form`, the `move` that hands the literal on, its `value`, then `done`
 * — so it completes under a cap of 4 and ends as `'iteration-limit'` under a
 * cap of 3. The run reads no state but the one it steps and the loaded
 * state's stores; it never reads an `error` outcome's `control` or `stack`
 * as where the run stopped — the failure's `origin` says where.
 *
 * **Yielding.** After every 100 steps the run gives the event loop a turn,
 * through a message channel, not a zero timer
 * ([`DOCS.md`](./DOCS.md) § Structural constraints), so a timer or a click
 * handler runs while a long run is drained and a `stop()` it makes is seen
 * at the next step. The run holds no channel, timer or listener once it has
 * ended.
 *
 * **The events**, one per step outcome whose gate is on — the outcome's
 * `kind` is the event's name and its gate, a `move` and `done` making none —
 * each frozen, built only when its gate is on (a gated-off moment writes no
 * text), and stamped with `step`: its place among the events emitted, from 1,
 * without gaps. A text is a value written by
 * [`../../lib/framing/write-environment-value.ts`](../../lib/framing/write-environment-value.ts)
 * over the run's heap and promises as they stand once the step is taken. A
 * binding list is frozen, each binding `{ name, value, text }` frozen, in the
 * order of its names. The fields, by the step outcome:
 *
 * - **form** → `form`: `formIndex` and `expression`, the outcome's own.
 * - **lookup** → `lookup`: `name`, `frameId`, `foundIn`, `hops` and `value`,
 *   the outcome's; `text` the value's.
 * - **procedure** → `procedure`: from the outcome's `closure` — its `id` as
 *   `procedureId`, its `name`, its `parameters` (the closure's own array) and
 *   its `frameId`; `text` the closure's.
 * - **call** → `call`: `procedureId` the closure's `id`; `frameId`,
 *   `callerFrameId` and `tail` the outcome's; `parentFrameId` the closure's
 *   `frameId`; `bindings` the closure's `parameters` with the outcome's
 *   `arguments`, one for one.
 * - **primitive** → `primitive`: `name`, `arguments` (the outcome's own
 *   array) and `value` the outcome's; `argumentTexts` a frozen array, each
 *   argument's text in order; `text` the value's.
 * - **mutate** → `mutate`: `pairId` the outcome's `pair`'s `id`; `slot` and
 *   `value` the outcome's; `text` the value's.
 * - **let** → `let`: `frameId` the outcome's; `parentFrameId` its `parent`;
 *   `bindings` its `names` with its `values`, one for one.
 * - **define**, **assign** → the same name: `frameId`, `name` and `value`
 *   the outcome's; `text` the value's.
 * - **return** → `return`: `procedureId`, `frameId`, `callerFrameId` and
 *   `value` the outcome's; `text` the value's.
 * - **delay** → `delay`: `promiseId` the outcome's `promise`'s `id`;
 *   `frameId` the outcome's; `pairId` its `pair`'s `id`, or `null` with it.
 * - **force** → `force`: `promiseId` the `promise`'s `id`; `memoized` the
 *   outcome's; `value` the outcome's and `text` its text, `null` both when
 *   `value` is `null`.
 * - **remember** → `remember`: `promiseId` the `promise`'s `id`; `value` the
 *   outcome's; `text` its text.
 * - **value** → `value`: `formIndex` and `value` the outcome's; `text` the
 *   value's.
 * - **error** → `error`: `failure`, the step's own object.
 * - **move**, **done** → no event.
 *
 * `datumPath` is the outcome's `origin` — for `error`, the failure's — and
 * `span` is `spec.read.byPath[datumPath]`; both are `null` together where
 * the origin is `null`. A non-null path the reader holds no span for is a
 * defect of the machine (below), never answered with a default span.
 *
 * **The result**, frozen, as the run ended:
 *
 * - `outcome` and `ok` — `ok` true exactly for `'complete'`.
 * - `events` — every event emitted, in order: the same objects the iterator
 *   gave.
 * - `stepsTaken` — the machine steps taken: the steps `step()` returned
 *   from — a step that throws is not counted; one whose event could not be
 *   built is.
 * - `value` and `text` — on `'complete'` only: the value of the last
 *   `value` outcome when its `formIndex` is the program's last form's, and
 *   its text, written at the settle; `null` both when the last form is a
 *   definition, when the program has no forms, and on every other outcome.
 * - `error` — on `'error'`: the step's failure, the same object; or, for a
 *   defect, `{ kind: 'defect', message }`. Otherwise `null`.
 * - `frames`, `promises` and `heap` — the run's three stores as it ended,
 *   the loaded state's arrays, which every state of the run shares (never
 *   frozen: the run's mutable stores).
 *
 * **A defect.** A throw from the machine or the writer — `step` given a state
 * it was not built for, a datum the reader does not produce, an id no store
 * holds, or a span the reader does not hold — is caught once, at the run, and
 * ends it as `'error'` with `{ kind: 'defect', message }`, the thrown error's
 * message. No `error` event is emitted for a defect, whatever the gate: the
 * event's failure is the learner's, and a defect is the machine's.
 *
 * **The source's own settles.** `inertCancelResult()` — the run never
 * started — is outcome `'cancel'`, `ok` false, no events, `stepsTaken` 0,
 * `value`, `text` and `error` `null`, and the loaded state's stores: the
 * frames holding the empty global frame, no promise, no pair.
 * `sourceDefectResult(cause)` is outcome `'error'` with
 * `{ kind: 'defect', message }`, the cause's `message` when it is an `Error`
 * and `String(cause)` otherwise, the events emitted and the steps taken so
 * far, and the run's stores.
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
	_spec: EnvironmentSpec,
	_options: ResolvedEnvironmentOptions,
	_bounds: RunBounds,
): StreamingSource<EnvironmentEvent, EnvironmentResult> {
	throw new Error('not implemented — its slice writes the rules and tests');
}
