import type { ReactElement } from 'react';

import type KnobValue from './types/knob-value.js';
import type Knob from './types/knob.js';

type KnobsProperties = {
	readonly knobs: ReadonlyArray<Knob>;
	readonly onKnob: (name: string, value: KnobValue) => void;
};

/**
 * Draw each declared knob with its label and what its value means now.
 */
export default function Knobs(_properties: KnobsProperties): ReactElement {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
