import type CrossingRoute from './types/crossing-route.js';
import type HandedPaths from './types/handed-paths.js';
import type ShapeChange from './types/shape-change.js';

/**
 * Re-key every handed path into the shape on screen, announcing each declined
 * selection, focus and annotation, and each ghost under cons — never a hover.
 */
export default function crossShape(
	_handed: HandedPaths,
	_route: CrossingRoute,
): ShapeChange {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
