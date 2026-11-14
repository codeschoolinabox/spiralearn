import freezeInPlace from '../../../../../../lib/utils/freeze-in-place.js';
import type Shape from '../../../../lib/shapes/types/shape.js';
import type AnnotationChannel from '../types/annotation-channel.js';
import type Annotation from '../types/annotation.js';

import type Announcement from './types/announcement.js';
import type Feedback from './types/feedback.js';

/**
 * Say what did not reach the picture, why, and in which drawing and shape, as
 * one feedback message — or none.
 *
 * @remarks
 * No announcements → `null`. Otherwise a `Feedback` of tone `'neutral'`.
 *
 * **One sentence per announcement**, `L` the drawing's label and `S` the
 * shape on screen (`elements` or `cons`). Its subject, by what it carries:
 * an annotation by its `as` — `blank` → "The blank", `'target'` → "The
 * target", `'right'` → "The right answer", `'wrong'` → "The wrong answer",
 * `'dim'` → "The dimmed part"; `selection` → "The selection"; `focus` → "The
 * focus"; `click` → "That click". Then, by reason:
 *
 * - `dot` — "⟨subject⟩ was a dot, which L, in the S shape, has no cell for."
 * - `absent` — "⟨subject⟩ points at nothing in this program, so L, in the S
 *   shape, cannot show it."
 * - `unanchored` — "⟨subject⟩ is in a tree nobody typed, so L, in the S
 *   shape, cannot place it."
 * - `unwritten`, carried by a click — "That click, in L, in the S shape,
 *   could not become a selection: it was on a part nobody wrote, which stands
 *   for the rest of a list." — a click with no element answer is announced as
 *   the selection that could not cross (`./README.md`).
 * - `unwritten`, carried by anything else — "⟨subject⟩ was a part nobody
 *   wrote, which L, in the S shape, has no cell for."
 * - `ghost-under-cons` — "⟨subject⟩ marks a place between two parts, which
 *   L, in the S shape, has no place for."
 * - `channel-not-drawn` — "⟨subject⟩ can't be drawn: L, in the S shape, draws
 *   no ⟨channel⟩s." — ⟨channel⟩ `blank`, `mark` or `ghost`, the annotation's
 *   channel as `listUnseenAnnotations` reads it.
 *
 * Journey 4's sentence is the `dot` one: "the target was a dot, which boxes,
 * in the cons shape, has no cell for." (`../ux/user-journeys.md`). The human
 * accepted the other sentences as written (2026-11-13). A sentence names no
 * path: a path is an address, not something a learner reads.
 *
 * **One announcement:** `message` is its sentence, `detail` null. **More
 * than one:** `message` is "N things can't be shown in L, in the S shape." —
 * N the count, written as digits — and `detail` is every sentence, in the
 * order given, joined by `\n`. Nothing is merged or dropped.
 *
 * `message` and `detail` are text, never markup: `L` reaches them as given.
 *
 * Pure. The result is fresh, frozen with `freezeInPlace`.
 */
export default function announce(
	announcements: ReadonlyArray<Announcement>,
	drawingLabel: string,
	shape: Shape,
): Feedback | null {
	const where = `${drawingLabel}, in the ${shape} shape`;
	const sentences = announcements.map((one) => sentenceFor(one, where));

	if (sentences.length === 0) return null;
	if (sentences.length === 1) {
		return freezeInPlace({
			tone: 'neutral' as const,
			message: sentences[0],
			detail: null,
		});
	}
	return freezeInPlace({
		tone: 'neutral' as const,
		message: `${sentences.length} things can't be shown in ${where}.`,
		detail: sentences.join('\n'),
	});
}

const ANNOTATION_SUBJECTS = {
	blank: 'The blank',
	target: 'The target',
	right: 'The right answer',
	wrong: 'The wrong answer',
	dim: 'The dimmed part',
} as const;

const CARRIER_SUBJECTS = {
	selection: 'The selection',
	focus: 'The focus',
	click: 'That click',
} as const;

function sentenceFor(one: Announcement, where: string): string {
	if (one.carries === 'click' && one.reason === 'unwritten') {
		return `That click, in ${where}, could not become a selection: it was on a part nobody wrote, which stands for the rest of a list.`;
	}
	const subject =
		one.carries === 'annotation'
			? ANNOTATION_SUBJECTS[one.annotation.as]
			: CARRIER_SUBJECTS[one.carries];

	if (one.reason === 'dot') {
		return `${subject} was a dot, which ${where}, has no cell for.`;
	}
	if (one.reason === 'absent') {
		return `${subject} points at nothing in this program, so ${where}, cannot show it.`;
	}
	if (one.reason === 'unanchored') {
		return `${subject} is in a tree nobody typed, so ${where}, cannot place it.`;
	}
	if (one.reason === 'unwritten') {
		return `${subject} was a part nobody wrote, which ${where}, has no cell for.`;
	}
	if (one.reason === 'channel-not-drawn') {
		return `${subject} can't be drawn: ${where}, draws no ${channelOf(one.annotation)}s.`;
	}
	return `${subject} marks a place between two parts, which ${where}, has no place for.`;
}

function channelOf(annotation: Annotation): AnnotationChannel {
	if (annotation.as === 'blank') return 'blank';
	return annotation.target.kind === 'before' ? 'ghost' : 'mark';
}
