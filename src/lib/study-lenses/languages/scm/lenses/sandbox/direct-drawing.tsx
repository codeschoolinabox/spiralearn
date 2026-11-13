import type { ReactElement } from 'react';

import type Drawing from '../components/drawings/types/drawing.js';

import type HarnessState from './types/harness-state.js';

type DirectDrawingProperties = {
	readonly state: HarnessState;
	readonly drawing: Drawing;
};

/**
 * The direct panel: the chosen drawing, gathered and handed without the
 * shell, with a pointer of its own.
 *
 * @remarks
 * Mounted afresh — keyed — for each shape on screen and each program, so its
 * pointer starts empty after either changes: a path it held in one grammar or
 * one program never reaches a drawing in another.
 *
 * @remarks
 * Its own state is a `Pointer`, empty at mount; the bench keys it by
 * `state.shape`, `state.synthetic` and `state.source`. Each render: where
 * `drawing.draws.shapes` lacks `state.shape`, it says
 * `<label> does not draw the <shape> shape.` and draws nothing; where
 * `drawing.draws.needsSource` holds and `state.synthetic` is true, it says
 * `<label> needs the source, and the tree is handed without it.`; otherwise it
 * skims `state.source`, gathers the source facts
 * (`gatherSourceFacts(makeOrigin(state, skimmed), state.shape, state.mode)`)
 * and renders `drawing.render` with
 * `makeDrawingProperties(state, facts, pointer, setPointer)`. It renders no
 * probe itself: the bench renders it inside a probe, so a throw from the skim, the gathering or the drawing shows
 * in this panel alone.
 */
export default function DirectDrawing(
	_properties: DirectDrawingProperties,
): ReactElement {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
