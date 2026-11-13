import type DrawingCapabilities from '../types/drawing-capabilities.js';

import type StageInput from './types/stage-input.js';
import type StagedDrawing from './types/staged-drawing.js';

/**
 * Turn the lens's elements-grammar state into the properties of the drawing
 * on screen, the route back, and what to announce.
 */
export default function stageDrawing(
	_input: StageInput,
	_draws: DrawingCapabilities,
): StagedDrawing {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
