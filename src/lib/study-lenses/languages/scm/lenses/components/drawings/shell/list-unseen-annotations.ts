import type Annotation from '../types/annotation.js';
import type DrawingCapabilities from '../types/drawing-capabilities.js';

import type Announcement from './types/announcement.js';

/**
 * Announce each annotation of a channel the drawing on screen does not draw.
 */
export default function listUnseenAnnotations(
	_annotations: ReadonlyArray<Annotation>,
	_draws: DrawingCapabilities,
): ReadonlyArray<Announcement> {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
