import type AnnotationChannel from '../types/annotation-channel.js';
import type Annotation from '../types/annotation.js';

/**
 * The annotation channel an annotation is drawn on.
 *
 * @remarks
 * `as: 'blank'` → `'blank'`; a mark (`'target'`, `'right'`, `'wrong'`,
 * `'dim'`) on an `at` target → `'mark'`; a mark on a `before` target — a
 * ghost → `'ghost'`. The blank arm's target is `at` by type, so the target's
 * kind decides only for a mark.
 *
 * Pure; returns a string, so nothing is frozen.
 */
export default function channelOf(annotation: Annotation): AnnotationChannel {
	if (annotation.as === 'blank') return 'blank';
	return annotation.target.kind === 'at' ? 'mark' : 'ghost';
}
