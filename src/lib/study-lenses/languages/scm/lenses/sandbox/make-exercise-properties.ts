import type { SkimResult } from '../../lib/skimming/types.js';
import type ExerciseProperties from '../components/drawings/shell/types/exercise-properties.js';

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
	_state: HarnessState,
	_skimmed: SkimResult,
	_dispatch: (event: HarnessEvent) => void,
): ExerciseProperties {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
