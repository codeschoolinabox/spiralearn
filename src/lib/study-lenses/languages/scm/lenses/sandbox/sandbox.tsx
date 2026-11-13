import type { ReactElement } from 'react';

import type CorpusProgram from './types/corpus-program.js';

type SandboxProperties = {
	readonly corpus: ReadonlyArray<CorpusProgram>;
};

/**
 * The bench: the program, the harness and its controls, and one probe for
 * each thing it mounts — the shell's parts, the chosen drawing, the whole
 * exercise and slot-fill — each probe's render calling into the other
 * modules itself, so a throw takes down its own panel alone.
 *
 * @remarks
 * **State.** `useReducer(stepHarness, …)`, its first state read lazily:
 * `readKept` over `sessionStorage`'s `scm-lenses-sandbox` item (a storage that
 * throws reads as none), then a `pick` that is no corpus program's
 * `level/file` becomes null, the text kept. The state — from the first render
 * on, that first state included — is written back to that item as JSON; a
 * write that throws is ignored.
 *
 * **Page.** Every panel is a `<section>` labelled by an `<h2>` holding its
 * title — the two below, then each probe's. In order:
 *
 * 1. A `program` panel: a `<textarea>` holding `state.source` — typing dispatches
 *    `program` with the text and a null pick — and a select `corpus program`,
 *    one option per corpus program labelled `level/file`, plus `(typed)` for
 *    no pick; choosing one dispatches `program` with its source and its name,
 *    and choosing `(typed)` dispatches `program` with the current text and a
 *    null pick.
 * 2. A `harness` panel: `HarnessControls` over `BENCH_DRAWINGS`.
 * 3. One `Probe` each, titled and rendering, all inside its `render` thunk:
 *    `disclosure` — the shell's `Disclosure` (id `sandbox-disclosure`, summary
 *    `a disclosure`, a sentence inside); `knobs` — `Knobs` over
 *    `makeFixtureKnobs(state.knobs)`, `onKnob` dispatching `knob`; `legend` —
 *    the chosen drawing's `legend`; `path trail` — `PathTrail` over the
 *    program's skimmed tree, `path` the handed focus, `onFocus` dispatching
 *    `focus`; `drawing picker` — `DrawingPicker` over `BENCH_DRAWINGS`,
 *    `state.needs`, `hasSource` = `state.needs.sourceShown` and not
 *    `state.synthetic`, `state.shape`, `state.drawingId`, its callbacks
 *    dispatching `shape` and `drawing`; `direct drawing` — `DirectDrawing`,
 *    keyed by shape, `synthetic` and source; `exercise` — the shell's
 *    `Exercise` with `makeExerciseProperties(state, skim(state.source),
 *    dispatch)`; `slot-fill` — `openLens(slotFillLens, schemeModule,
 *    state.source)`: open → the lens's `main`, keyed by the source, with the
 *    properties; refused by the module → `The Scheme module does not serve
 *    this program.`; by the lens → `slot-fill does not open this program.`;
 *    async → `The Scheme module answered with a promise; the bench does not
 *    wait for one.`
 *
 * The chosen drawing is `BENCH_DRAWINGS`' entry with `state.drawingId`, else
 * `tree`.
 */
export default function Sandbox(_properties: SandboxProperties): ReactElement {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
