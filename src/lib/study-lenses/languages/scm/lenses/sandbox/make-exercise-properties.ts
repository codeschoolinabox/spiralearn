import type { SkimResult } from '../../lib/skimming/types.js';
import type ExerciseProperties from '../components/drawings/shell/types/exercise-properties.js';

import BENCH_DRAWINGS from './bench-drawings.js';
import makeFixtureKnobs from './make-fixture-knobs.js';
import makeOrigin from './make-origin.js';
import type HarnessEvent from './types/harness-event.js';
import type HarnessState from './types/harness-state.js';

/**
 * What the harness hands the shell for one render: its program's origin, its
 * elements-grammar paths, the bench's drawings and the fixture knobs, every
 * callback dispatching a harness event.
 *
 * @remarks
 * `skimmed` is the skim of `state.source`. The fields:
 *
 * - `id` `'scm-lenses-sandbox'`; `task` `'Point at any part of the program.'`;
 *   `status` the pick (`level/file`) or `'a typed program'`; `help`
 *   `'The bench's stand-in lens: it marks nothing by itself.'`.
 * - `feedback`, `drawingId`, `needs`, `shape`, `mode`,
 *   `expandAbbreviations`, `weightMetric` and `handed` straight from `state`.
 * - `knobs` `makeFixtureKnobs(state.knobs)`; `drawings` `BENCH_DRAWINGS`;
 *   `origin` `makeOrigin(state, skimmed)`.
 * - `onKnob(name, value)` dispatches `{ kind: 'knob', name, value }`;
 *   `onDrawing(id)` `{ kind: 'drawing', drawingId: id }`; `onShape(shape)`
 *   `{ kind: 'shape', shape }`; `onHover`, `onSelect` and `onFocus` dispatch
 *   `hover`, `select` and `focus` with the path the shell gives — already
 *   crossed back into the elements grammar.
 */
export default function makeExerciseProperties(
	state: HarnessState,
	skimmed: SkimResult,
	dispatch: (event: HarnessEvent) => void,
): ExerciseProperties {
	return {
		id: 'scm-lenses-sandbox',
		task: 'Point at any part of the program.',
		status: state.pick ?? 'a typed program',
		help: "The bench's stand-in lens: it marks nothing by itself.",
		feedback: state.feedback,
		knobs: makeFixtureKnobs(state.knobs),
		onKnob(name, value) {
			dispatch({ kind: 'knob', name, value });
		},
		drawings: BENCH_DRAWINGS,
		drawingId: state.drawingId,
		needs: state.needs,
		onDrawing(id) {
			dispatch({ kind: 'drawing', drawingId: id });
		},
		origin: makeOrigin(state, skimmed),
		shape: state.shape,
		onShape(shape) {
			dispatch({ kind: 'shape', shape });
		},
		mode: state.mode,
		expandAbbreviations: state.expandAbbreviations,
		weightMetric: state.weightMetric,
		handed: state.handed,
		onHover(path) {
			dispatch({ kind: 'hover', path });
		},
		onSelect(path) {
			dispatch({ kind: 'select', path });
		},
		onFocus(path) {
			dispatch({ kind: 'focus', path });
		},
	};
}
