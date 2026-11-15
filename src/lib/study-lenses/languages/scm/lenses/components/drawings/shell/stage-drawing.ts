import type DrawingCapabilities from '../types/drawing-capabilities.js';

import crossShape from './cross-shape.js';
import listUnseenAnnotations from './list-unseen-annotations.js';
import type CrossingRoute from './types/crossing-route.js';
import type StageInput from './types/stage-input.js';
import type StagedDrawing from './types/staged-drawing.js';

/**
 * Turn the lens's elements-grammar state into the properties of the drawing
 * on screen, the route back, and what to announce.
 *
 * @remarks
 * Phases 3–6 of `./DOCS.md` § Execution phases, in order: route, cross down,
 * check channels, stage.
 *
 * 1. **The route** is chosen from the two sets of facts alone:
 *    - `input.onScreen.shape` is `'elements'` → `{ by: 'same', tree:
 *      input.onScreen.tree }`;
 *    - else, where `input.elements.spans` and `input.onScreen.spans` are both
 *      non-null — both shapes read from one source → `{ by: 'spans',
 *      elements: { tree: input.elements.tree, spans: input.elements.spans },
 *      cons: { tree: input.onScreen.tree, spans: input.onScreen.spans } }`;
 *    - else — a synthetic tree, or skeleton mode, where the cons side was
 *      derived from the tree → `{ by: 'structure', elements:
 *      input.elements.tree, cons: input.onScreen.tree }`.
 * 2. **Cross down**: `crossShape(input.handed, route)`, its `handed` and its
 *    announcements taken as they are.
 * 3. **Check channels**: `listUnseenAnnotations(crossed annotations, draws)`
 *    over the annotations that crossed — so an annotation `crossShape`
 *    already announced is never announced again.
 * 4. **Stage**: `properties` is every field of `input.onScreen` (`tree`,
 *    `spans`, `source`, `failures`, `kinds`, `cons`, `consSpans`, `shape`),
 *    `input.mode`, `input.expandAbbreviations` and `input.weightMetric`
 *    passed through, and `hovered`, `selected`, `focus` and `annotations` from
 *    the crossed `handed` — every crossed annotation, one of a channel the
 *    drawing does not draw included: it is announced, and the drawing leaves
 *    it undrawn. `route` is the route of rule 1. `announcements` hold
 *    `crossShape`'s, in its order, then the channel check's, in its order.
 *
 * Only `draws.channels` is read: whether the drawing can draw the shape on
 * screen, and how it honours a focus, are the picker's and the drawing's.
 *
 * ⚠ Stated limits (the human's ruling, 2026-11-14): each of these is drawn by
 * no drawing and announced by nothing — an annotation outside a `'root'`
 * focus, on an ancestor of the focus or beside it; a mark or a ghost under a
 * blank; a ghost on a leaf — the cons shape's `'()'` included; a ghost whose
 * `before` index is out of range; a ghost whose `parent` names no node; a
 * ghost on `'$'` beside a focused root. The announcements name what
 * did not cross and what the drawing does not draw, nothing else.
 *
 * Identity: `properties`' facts are `input.onScreen`'s own values, and the
 * route's trees and spans the facts' own, by reference — so a caller can
 * memoize on them; the paths and annotations are `crossShape`'s, each
 * announcement its maker's.
 *
 * Pure; never throws, whatever strings the paths are. The result,
 * `properties`, `route` (and a `'spans'` route's two sides) and the
 * `announcements` array are fresh, frozen with `Object.freeze` — never
 * `freezeInPlace`, which would freeze the facts and the caller's annotations
 * it holds; those are neither cloned nor frozen here.
 */
export default function stageDrawing(
	input: StageInput,
	draws: DrawingCapabilities,
): StagedDrawing {
	const route = chooseRoute(input);
	const change = crossShape(input.handed, route);
	const unseen = listUnseenAnnotations(change.handed.annotations, draws);
	const { onScreen } = input;
	return Object.freeze({
		properties: Object.freeze({
			tree: onScreen.tree,
			spans: onScreen.spans,
			source: onScreen.source,
			failures: onScreen.failures,
			kinds: onScreen.kinds,
			cons: onScreen.cons,
			consSpans: onScreen.consSpans,
			shape: onScreen.shape,
			mode: input.mode,
			expandAbbreviations: input.expandAbbreviations,
			weightMetric: input.weightMetric,
			hovered: change.handed.hovered,
			selected: change.handed.selected,
			focus: change.handed.focus,
			annotations: change.handed.annotations,
		}),
		route,
		announcements: Object.freeze([...change.announcements, ...unseen]),
	});
}

function chooseRoute(input: StageInput): CrossingRoute {
	const { elements, onScreen } = input;
	if (onScreen.shape === 'elements') {
		return Object.freeze({ by: 'same', tree: onScreen.tree });
	}
	const elementSpans = elements.spans;
	const consSpans = onScreen.spans;
	if (elementSpans !== null && consSpans !== null) {
		return Object.freeze({
			by: 'spans',
			elements: Object.freeze({ tree: elements.tree, spans: elementSpans }),
			cons: Object.freeze({ tree: onScreen.tree, spans: consSpans }),
		});
	}
	return Object.freeze({
		by: 'structure',
		elements: elements.tree,
		cons: onScreen.tree,
	});
}
