import React, { useEffect, useId, useReducer, type ReactElement } from 'react';

import type { GenericLens } from '../../../../contracts/lenses/types.js';
import schemeModule from '../../embodiments/scm/index.js';
import skim from '../../lib/skimming/skim.js';
import Disclosure from '../components/drawings/shell/disclosure.jsx';
import DrawingPicker from '../components/drawings/shell/drawing-picker.jsx';
import Exercise from '../components/drawings/shell/exercise.jsx';
import Knobs from '../components/drawings/shell/knobs.jsx';
import PathTrail from '../components/drawings/shell/path-trail.jsx';
import tree from '../components/drawings/tree/index.js';
import seeTheTreeLens from '../see-the-tree/index.jsx';
import slotFillLens from '../slot-fill/index.jsx';

import BENCH_DRAWINGS from './bench-drawings.js';
import DirectDrawing from './direct-drawing.jsx';
import HarnessControls from './harness-controls.jsx';
import makeExerciseProperties from './make-exercise-properties.js';
import makeFixtureKnobs from './make-fixture-knobs.js';
import openLens from './open-lens.js';
import Probe from './probe.jsx';
import readKept from './read-kept.js';
import stepHarness from './step-harness.js';
import type CorpusProgram from './types/corpus-program.js';
import type HarnessEvent from './types/harness-event.js';
import type HarnessState from './types/harness-state.js';

type SandboxProperties = {
	readonly corpus: ReadonlyArray<CorpusProgram>;
};

/**
 * The bench: the program, the harness and its controls, and one probe for
 * each thing it mounts — the shell's parts, the chosen drawing, the whole
 * exercise, slot-fill and see-the-tree — each probe's render calling into
 * the other modules itself, so a throw takes down its own panel alone.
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
 * 1. A `program` panel: a `<textarea>` holding `state.source` — typing
 *    dispatches `program` with the text and a null pick — and a select
 *    `corpus program`, one option per corpus program labelled `level/file`,
 *    plus `(typed)` for no pick; choosing one dispatches `program` with its
 *    source and its name, and choosing `(typed)` dispatches `program` with the
 *    current text and a null pick.
 * 2. A `harness` panel: `HarnessControls` over `BENCH_DRAWINGS`.
 * 3. One `Probe` each, titled and rendering, all inside its `render` thunk:
 *    `disclosure` — the shell's `Disclosure` (id `sandbox-disclosure`, summary
 *    `a disclosure`, a sentence inside); `knobs` — `Knobs` over
 *    `makeFixtureKnobs(state.knobs)`, `onKnob` dispatching `knob`; `legend` —
 *    the chosen drawing's `legend`; `path trail` — `PathTrail` over the
 *    program's skimmed tree, `path` the handed focus, `onFocus` dispatching
 *    `focus`; `drawing picker` — `DrawingPicker` over `BENCH_DRAWINGS`,
 *    `state.needs`, `hasSource` = not `state.synthetic` (whether the tree has a
 *    source, as the exercise's origin has it), `state.shape`,
 *    `state.drawingId`, its callbacks dispatching `shape` and `drawing`;
 *    `direct drawing` — `DirectDrawing`, keyed by shape, `synthetic` and
 *    source; `exercise` — the shell's `Exercise` with
 *    `makeExerciseProperties(state, skim(state.source), dispatch)`; then one
 *    probe per lens, each titled with the lens's `name` — `slot-fill`
 *    (`slotFillLens`), then `see-the-tree` (`seeTheTreeLens`, the see-the-tree
 *    lens's `index`).
 *
 * **A lens's probe** renders `openLens(lens, schemeModule, state.source)`:
 * open → the lens's `main`, keyed by the source, with the properties; refused
 * by the module → `The Scheme module does not serve this program.`; by the
 * lens → `<name> does not open this program.`, `<name>` the lens's `name`
 * (`slot-fill does not open this program.`,
 * `see-the-tree does not open this program.`); async →
 * `The Scheme module answered with a promise; the bench does not wait for one.`
 * The harness hands a lens nothing but the source: its `config` is the lens's
 * own (`openLens`'s), and what the learner does inside it stays in it.
 *
 * The chosen drawing is `BENCH_DRAWINGS`' entry with `state.drawingId`, else
 * `tree`.
 */
export default function Sandbox({ corpus }: SandboxProperties): ReactElement {
	const [state, dispatch] = useReducer(stepHarness, corpus, firstState);
	const programId = useId();
	const corpusId = useId();
	const headingId = useId();
	useEffect(keepState, [state]);

	const drawing =
		BENCH_DRAWINGS.find((each) => each.id === state.drawingId) ?? tree;
	const Legend = drawing.legend;

	function keepState(): void {
		try {
			sessionStorage.setItem(KEY, JSON.stringify(state));
		} catch {
			// a storage that throws keeps nothing
		}
	}

	function renderLens(lens: GenericLens): ReactElement {
		const opening = openLens(lens, schemeModule, state.source);
		if (opening.kind === 'refused' && opening.reason === 'module') {
			return <p>The Scheme module does not serve this program.</p>;
		}
		if (opening.kind === 'refused') {
			return <p>{lens.name} does not open this program.</p>;
		}
		if (opening.kind === 'async') {
			return (
				<p>
					The Scheme module answered with a promise; the bench does not wait for
					one.
				</p>
			);
		}
		const Main = lens.main;
		return <Main key={state.source} {...opening.properties} />;
	}

	return (
		<>
			<section aria-labelledby={headingId}>
				<h2 id={headingId}>program</h2>
				<label htmlFor={programId}>source</label>
				<textarea
					id={programId}
					value={state.source}
					onChange={(event) =>
						dispatch({
							kind: 'program',
							source: event.target.value,
							pick: null,
						})
					}
				/>
				<label htmlFor={corpusId}>corpus program</label>
				<select
					id={corpusId}
					value={state.pick ?? ''}
					onChange={(event) =>
						dispatch(pickEvent(corpus, event.target.value, state.source))
					}
				>
					<option value="">(typed)</option>
					{corpus.map((program) => (
						<option key={nameOf(program)} value={nameOf(program)}>
							{nameOf(program)}
						</option>
					))}
				</select>
			</section>
			<HarnessPanel state={state} dispatch={dispatch} />
			<Probe
				title="disclosure"
				render={() => (
					<Disclosure id="sandbox-disclosure" summary="a disclosure">
						<p>This sentence sits inside the disclosure.</p>
					</Disclosure>
				)}
			/>
			<Probe
				title="knobs"
				render={() => (
					<Knobs
						knobs={makeFixtureKnobs(state.knobs)}
						onKnob={(name, value) => dispatch({ kind: 'knob', name, value })}
					/>
				)}
			/>
			<Probe title="legend" render={() => <Legend />} />
			<Probe
				title="path trail"
				render={() => (
					<PathTrail
						tree={skim(state.source).tree}
						path={state.handed.focus}
						onFocus={(path) => dispatch({ kind: 'focus', path })}
					/>
				)}
			/>
			<Probe
				title="drawing picker"
				render={() => (
					<DrawingPicker
						drawings={BENCH_DRAWINGS}
						needs={state.needs}
						hasSource={!state.synthetic}
						shape={state.shape}
						drawingId={state.drawingId}
						onShape={(shape) => dispatch({ kind: 'shape', shape })}
						onDrawing={(id) => dispatch({ kind: 'drawing', drawingId: id })}
					/>
				)}
			/>
			<Probe
				title="direct drawing"
				render={() => (
					<DirectDrawing
						key={`${state.shape}|${state.synthetic}|${state.source}`}
						state={state}
						drawing={drawing}
					/>
				)}
			/>
			<Probe
				title="exercise"
				render={() => (
					<Exercise
						{...makeExerciseProperties(state, skim(state.source), dispatch)}
					/>
				)}
			/>
			<Probe
				title={slotFillLens.name}
				render={() => renderLens(slotFillLens)}
			/>
			<Probe
				title={seeTheTreeLens.name}
				render={() => renderLens(seeTheTreeLens)}
			/>
		</>
	);
}

const KEY = 'scm-lenses-sandbox';

function nameOf(program: CorpusProgram): string {
	return `${program.level}/${program.file}`;
}

function readStorage(): string | null {
	try {
		return sessionStorage.getItem(KEY);
	} catch {
		return null;
	}
}

function firstState(corpus: ReadonlyArray<CorpusProgram>): HarnessState {
	const kept = readKept(readStorage());
	const known = corpus.some((program) => nameOf(program) === kept.pick);
	return known || kept.pick === null ? kept : { ...kept, pick: null };
}

function pickEvent(
	corpus: ReadonlyArray<CorpusProgram>,
	value: string,
	text: string,
): HarnessEvent {
	const program = corpus.find((each) => nameOf(each) === value);
	if (program === undefined)
		return { kind: 'program', source: text, pick: null };
	return { kind: 'program', source: program.source, pick: value };
}

type HarnessPanelProperties = {
	readonly state: HarnessState;
	readonly dispatch: (event: HarnessEvent) => void;
};

function HarnessPanel({
	state,
	dispatch,
}: HarnessPanelProperties): ReactElement {
	const headingId = useId();
	return (
		<section aria-labelledby={headingId}>
			<h2 id={headingId}>harness</h2>
			<HarnessControls
				state={state}
				drawings={BENCH_DRAWINGS}
				dispatch={dispatch}
			/>
		</section>
	);
}
