import type { ReactElement } from 'react';

import type Shape from '../../../../lib/shapes/types/shape.js';
import type Drawing from '../types/drawing.js';

import type LensNeeds from './types/lens-needs.js';

type DrawingPickerProperties = {
	readonly drawings: ReadonlyArray<Drawing>;
	readonly needs: LensNeeds;
	readonly hasSource: boolean;
	readonly shape: Shape;
	readonly drawingId: string;
	readonly onShape: (shape: Shape) => void;
	readonly onDrawing: (id: string) => void;
};

/**
 * Pick the shape first, then one of the drawings offered for it.
 */
export default function DrawingPicker(
	_properties: DrawingPickerProperties,
): ReactElement {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
