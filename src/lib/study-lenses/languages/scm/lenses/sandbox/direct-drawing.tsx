import React, { useState } from 'react';
import type { ReactElement } from 'react';

import skim from '../../lib/skimming/skim.js';
import gatherSourceFacts from '../components/drawings/gather-source-facts.js';
import type Drawing from '../components/drawings/types/drawing.js';

import makeDrawingProperties from './make-drawing-properties.js';
import makeOrigin from './make-origin.js';
import type HarnessState from './types/harness-state.js';
import type Pointer from './types/pointer.js';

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
export default function DirectDrawing({
	state,
	drawing,
}: DirectDrawingProperties): ReactElement {
	const [pointer, setPointer] = useState<Pointer>(EMPTY_POINTER);
	if (!drawing.draws.shapes.includes(state.shape)) {
		return <p>{`${drawing.label} does not draw the ${state.shape} shape.`}</p>;
	}
	if (drawing.draws.needsSource && state.synthetic) {
		return (
			<p>{`${drawing.label} needs the source, and the tree is handed without it.`}</p>
		);
	}
	const facts = gatherSourceFacts(
		makeOrigin(state, skim(state.source)),
		state.shape,
		state.mode,
	);
	const Render = drawing.render;
	return (
		<Render {...makeDrawingProperties(state, facts, pointer, setPointer)} />
	);
}

const EMPTY_POINTER: Pointer = { hovered: null, selected: null };
