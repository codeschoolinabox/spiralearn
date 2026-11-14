import type Annotation from '../types/annotation.js';
import type DrawingCapabilities from '../types/drawing-capabilities.js';

import type Announcement from './types/announcement.js';

/**
 * Announce each annotation of a channel the drawing on screen does not draw.
 *
 * @remarks
 * An annotation's channel: `as: 'blank'` → `'blank'`; a mark (`'target'`,
 * `'right'`, `'wrong'`, `'dim'`) on an `at` target → `'mark'`; a mark on a
 * `before` target → `'ghost'`.
 *
 * One announcement per annotation whose channel is missing from
 * `draws.channels`, in the order of `annotations`: `{ carries: 'annotation',
 * annotation, reason: 'channel-not-drawn' }`. None when the drawing draws
 * every channel present. Two annotations of one missing channel are two
 * announcements; `announce` decides how they read.
 *
 * `annotations` are the ones that crossed into the shape on screen: one that
 * declined has been announced already and is not handed here, so nothing is
 * announced twice.
 *
 * Pure. The array and each announcement are fresh, frozen with
 * `Object.freeze`; each holds the caller's annotation by reference, neither
 * cloned nor frozen here: identity is kept so the shell can tell the set of
 * announcements it last showed from a new one across renders
 * (`./DOCS.md` § Structural constraints, the feedback slot's "latest").
 */
export default function listUnseenAnnotations(
	_annotations: ReadonlyArray<Annotation>,
	_draws: DrawingCapabilities,
): ReadonlyArray<Announcement> {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
