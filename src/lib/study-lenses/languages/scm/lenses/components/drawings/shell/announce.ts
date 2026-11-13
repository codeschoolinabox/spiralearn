import type Shape from '../../../../lib/shapes/types/shape.js';

import type Announcement from './types/announcement.js';
import type Feedback from './types/feedback.js';

/**
 * Say what did not reach the picture, why, and in which drawing and shape, as
 * one feedback message — or none.
 */
export default function announce(
	_announcements: ReadonlyArray<Announcement>,
	_drawingLabel: string,
	_shape: Shape,
): Feedback | null {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
