import type DeclineReason from '../../../../../lib/shapes/types/decline-reason.js';
import type { SexpPath } from '../../../../../lib/skimming/types.js';
import type Annotation from '../../types/annotation.js';

/**
 * Something a lens handed down, or a learner clicked, that did not reach its
 * destination — and why.
 *
 * @remarks
 * Three arms. An annotation is announced when its crossing declines, when it
 * is a ghost under the cons shape (a pair has no position between children),
 * or when the drawing on screen does not draw its channel — read after the
 * crossing, so a declined annotation is announced once. A selection or a focus
 * is announced when its crossing down to the shape on screen declines; its
 * `path` is in the elements grammar. A click is announced when it cannot cross
 * back up; its `path` is in the grammar of the shape on screen, the one place a
 * cons path appears. A hover that cannot cross is never announced: it is
 * transient, and announcing it would flood the one feedback slot.
 */
type Announcement =
	| {
			readonly carries: 'annotation';
			readonly annotation: Annotation;
			readonly reason: DeclineReason | 'ghost-under-cons' | 'channel-not-drawn';
	  }
	| {
			readonly carries: 'selection' | 'focus' | 'click';
			readonly path: SexpPath;
			readonly reason: DeclineReason;
	  };

export default Announcement;
