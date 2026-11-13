import type DrawingProperties from '../components/drawings/types/drawing-properties.js';
import type SourceFacts from '../components/drawings/types/source-facts.js';

import type HarnessState from './types/harness-state.js';
import type Pointer from './types/pointer.js';

/**
 * What the direct drawing panel hands the chosen drawing: the gathered source
 * facts, the panel's own pointer, and the harness's annotations and focus only
 * where the shape on screen is the elements shape.
 */
export default function makeDrawingProperties(
	_state: HarnessState,
	_facts: SourceFacts,
	_pointer: Pointer,
	_onPointer: (pointer: Pointer) => void,
): DrawingProperties {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
