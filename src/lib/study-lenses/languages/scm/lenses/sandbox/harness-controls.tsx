import type { ReactElement } from 'react';

import type Drawing from '../components/drawings/types/drawing.js';

import type HarnessEvent from './types/harness-event.js';
import type HarnessState from './types/harness-state.js';

type HarnessControlsProperties = {
	readonly state: HarnessState;
	readonly drawings: ReadonlyArray<Drawing>;
	readonly dispatch: (event: HarnessEvent) => void;
};

/**
 * The harness's controls: the shape, the mode, the drawing, the lens's needs,
 * a synthetic tree, the display settings, the harness's own feedback message,
 * the paths it hands down, and clear and reset.
 */
export default function HarnessControls(
	_properties: HarnessControlsProperties,
): ReactElement {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
