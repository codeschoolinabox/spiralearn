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
 */
export default function DirectDrawing(
	_properties: DirectDrawingProperties,
): ReactElement {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
