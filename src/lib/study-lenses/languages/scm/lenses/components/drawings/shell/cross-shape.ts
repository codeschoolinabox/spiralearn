import type DeclineReason from '../../../../lib/shapes/types/decline-reason.js';
import type { SexpPath } from '../../../../lib/skimming/types.js';
import type Annotation from '../types/annotation.js';

import crossByRoute from './cross-by-route.js';
import type Announcement from './types/announcement.js';
import type CrossingRoute from './types/crossing-route.js';
import type HandedPaths from './types/handed-paths.js';
import type ShapeChange from './types/shape-change.js';

/**
 * Re-key every handed path into the shape on screen, announcing each declined
 * selection, focus and annotation, and each ghost under cons — never a hover.
 *
 * @remarks
 * Every path crosses DOWN, onto the screen: `crossByRoute(path, route,
 * 'cons')`, whose `toward` the `'same'` route does not read. A route of `by:
 * 'same'` means the elements shape is on screen; `'spans'` and `'structure'`
 * mean the cons shape is.
 *
 * The rules, field by field of `handed`:
 *
 * 1. **`hovered`** — `null` stays `null`. Crossed → the crossed path. Declined
 *    → `null`, and nothing is announced, whatever the reason.
 * 2. **`selected`** — `null` stays `null`. Crossed → the crossed path.
 *    Declined → `null`, and one announcement `{ carries: 'selection', path,
 *    reason }`, `path` the handed (elements) path, `reason` the crossing's.
 * 3. **`focus`** — as `selected`, its announcement carrying `'focus'`. A focus
 *    is handed down only in the minted form: one `walkSexps` would not mint —
 *    `'$'`, `'$.0.'`, `'$.00'` — names no node, so it declines `'absent'` on
 *    every route and is announced, never passed through for a drawing to
 *    root at.
 * 4. **`annotations`**, each in order:
 *    - a ghost (a mark on a `before` target) under the `'same'` route is kept
 *      as it is: a position between siblings needs no crossing in the elements
 *      shape, and its parent and index are not checked here — a drawing draws
 *      nothing for one out of range, a stated limit (`../tree/face-tree.ts`);
 *    - a ghost under `'spans'` or `'structure'` is dropped, with one
 *      announcement `{ carries: 'annotation', annotation, reason:
 *      'ghost-under-cons' }` — whatever its parent and index, since a pair has
 *      no position between children;
 *    - any other (a blank, or a mark on an `at` target) crosses its
 *      `target.path`: crossed → kept, at the crossed path; declined → dropped,
 *      with one announcement `{ carries: 'annotation', annotation, reason }`,
 *      `reason` the crossing's.
 *
 * `announcements` hold, in this order: the selection's, the focus's, then the
 * annotations' in the order of `handed.annotations`. Every path in the result's
 * `handed` but a kept ghost's `parent` is one `walkSexps` mints, crossed by
 * `crossByRoute`. A declined annotation is announced here and is absent from
 * the result, so the channel check that follows (`listUnseenAnnotations`)
 * cannot announce it twice.
 *
 * Identity: an announced annotation is the caller's, by reference. Under the
 * `'same'` route a kept annotation is the caller's too, by reference — the path
 * crosses to itself. Under a cons route a kept annotation is a fresh record,
 * `{ as, target: { kind: 'at', path } }` with the crossed path, it and its
 * target frozen with `Object.freeze`.
 *
 * Pure; never throws, whatever strings the paths are. The result, its
 * `handed`, the `annotations` and `announcements` arrays and each announcement
 * are fresh, frozen with `Object.freeze` — never `freezeInPlace`, which would
 * freeze the caller's annotations it holds; those are neither cloned nor
 * frozen here.
 */
export default function crossShape(
	handed: HandedPaths,
	route: CrossingRoute,
): ShapeChange {
	const hovered = crossPointer(handed.hovered, route);
	const selection = crossPointer(handed.selected, route);
	const focus = crossPointer(handed.focus, route);
	const annotations = handed.annotations.map((annotation) =>
		crossAnnotation(annotation, route),
	);
	const kept = annotations.flatMap((one) => (one.kept ? [one.kept] : []));
	const announcements = [
		announceDeclined('selection', selection.declined),
		announceDeclined('focus', focus.declined),
		...annotations.map((one) => one.announcement),
	].filter((one) => one !== null);
	return Object.freeze({
		handed: Object.freeze({
			hovered: hovered.path,
			selected: selection.path,
			focus: focus.path,
			annotations: Object.freeze(kept),
		}),
		announcements: Object.freeze(announcements),
	});
}

// `declined` is the handed path and the reason it did not cross; `null` for a
// path that crossed, and for none handed down.
type Pointer = {
	readonly path: SexpPath | null;
	readonly declined: {
		readonly from: SexpPath;
		readonly reason: DeclineReason;
	} | null;
};

type CrossedAnnotation = {
	readonly kept: Annotation | null;
	readonly announcement: Announcement | null;
};

function crossPointer(path: SexpPath | null, route: CrossingRoute): Pointer {
	if (path === null) return { path: null, declined: null };
	const crossing = crossByRoute(path, route, 'cons');
	return crossing.kind === 'crossed'
		? { path: crossing.path, declined: null }
		: { path: null, declined: { from: path, reason: crossing.reason } };
}

function announceDeclined(
	carries: 'selection' | 'focus',
	declined: Pointer['declined'],
): Announcement | null {
	if (declined === null) return null;
	return Object.freeze({
		carries,
		path: declined.from,
		reason: declined.reason,
	});
}

function crossAnnotation(
	annotation: Annotation,
	route: CrossingRoute,
): CrossedAnnotation {
	const { target } = annotation;
	if (target.kind === 'before') {
		// A ghost: kept as it is in the elements shape, dropped under cons.
		return route.by === 'same'
			? { kept: annotation, announcement: null }
			: {
					kept: null,
					announcement: Object.freeze({
						carries: 'annotation',
						annotation,
						reason: 'ghost-under-cons',
					}),
				};
	}
	const crossing = crossByRoute(target.path, route, 'cons');
	if (crossing.kind === 'declined') {
		return {
			kept: null,
			announcement: Object.freeze({
				carries: 'annotation',
				annotation,
				reason: crossing.reason,
			}),
		};
	}
	return {
		kept:
			route.by === 'same' ? annotation : atPath(annotation.as, crossing.path),
		announcement: null,
	};
}

function atPath(as: Annotation['as'], path: SexpPath): Annotation {
	return Object.freeze({
		as,
		target: Object.freeze({ kind: 'at', path }),
	});
}
