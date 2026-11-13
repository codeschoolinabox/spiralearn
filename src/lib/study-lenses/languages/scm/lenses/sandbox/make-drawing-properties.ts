import type DrawingProperties from '../components/drawings/types/drawing-properties.js';
import type SourceFacts from '../components/drawings/types/source-facts.js';

import type HarnessState from './types/harness-state.js';
import type Pointer from './types/pointer.js';

/**
 * What the direct drawing panel hands the chosen drawing: the gathered source
 * facts, the panel's own pointer, and the harness's annotations and focus only
 * where the shape on screen is the elements shape.
 *
 * @remarks
 * Every field of `facts`, then: `mode`, `expandAbbreviations` and
 * `weightMetric` from `state`; `hovered` and `selected` from `pointer`;
 * `annotations` and `focus` from `state.handed` where `facts.shape` is
 * `'elements'`, and `[]` and `null` under `'cons'` — the harness's paths are
 * in the elements grammar and this panel crosses nothing. `onHover(path)`
 * calls `onPointer` with `pointer`'s `selected` and `path` as `hovered`;
 * `onSelect(path)` with `pointer`'s `hovered` and `path` as `selected`.
 */
export default function makeDrawingProperties(
	state: HarnessState,
	facts: SourceFacts,
	pointer: Pointer,
	onPointer: (pointer: Pointer) => void,
): DrawingProperties {
	const isElements = facts.shape === 'elements';
	return {
		...facts,
		mode: state.mode,
		expandAbbreviations: state.expandAbbreviations,
		weightMetric: state.weightMetric,
		hovered: pointer.hovered,
		selected: pointer.selected,
		annotations: isElements ? state.handed.annotations : [],
		focus: isElements ? state.handed.focus : null,
		onHover(path) {
			onPointer({ hovered: path, selected: pointer.selected });
		},
		onSelect(path) {
			onPointer({ hovered: pointer.hovered, selected: path });
		},
	};
}
