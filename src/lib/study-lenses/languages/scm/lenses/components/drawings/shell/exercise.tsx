import React, { useMemo, useState } from 'react';
import type { ReactElement } from 'react';

import type DeclineReason from '../../../../lib/shapes/types/decline-reason.js';
import type DrawingMode from '../../../../lib/shapes/types/drawing-mode.js';
import type Shape from '../../../../lib/shapes/types/shape.js';
import type {
	SexpPath,
	SexpSequence,
	SpansByPath,
} from '../../../../lib/skimming/types.js';
import gatherSourceFacts from '../gather-source-facts.js';
import type Drawing from '../types/drawing.js';
import type Origin from '../types/origin.js';
import type SourceFacts from '../types/source-facts.js';
import type Target from '../types/target.js';

import announce from './announce.js';
import crossByRoute from './cross-by-route.js';
import Disclosure from './disclosure.jsx';
import DrawingPicker from './drawing-picker.jsx';
import Knobs from './knobs.jsx';
import offerDrawings from './offer-drawings.js';
import PathTrail from './path-trail.jsx';
import SourcePane from './source-pane.jsx';
import stageDrawing from './stage-drawing.js';
import type Announcement from './types/announcement.js';
import type CrossingRoute from './types/crossing-route.js';
import type DrawingOffer from './types/drawing-offer.js';
import type ExerciseProperties from './types/exercise-properties.js';
import type Feedback from './types/feedback.js';
import type StageInput from './types/stage-input.js';
import type StagedDrawing from './types/staged-drawing.js';

import './exercise.css';

type ElementsFacts = SourceFacts & { readonly shape: 'elements' };

type SourcedFacts = ElementsFacts & {
	readonly source: string;
	readonly spans: SpansByPath;
};

type Gathered = {
	readonly elements: ElementsFacts;
	readonly onScreen: SourceFacts;
};

type Picture =
	| { readonly kind: 'says'; readonly text: string }
	| {
			readonly kind: 'drawn';
			readonly drawing: Drawing;
			readonly staged: StagedDrawing;
	  };

type Slot = {
	readonly feedback: Feedback | null;
	readonly owner: 'lens' | 'announcements' | 'click' | null;
};

type Seen = {
	readonly lens: Feedback | null;
	readonly announcements: ReadonlyArray<Announcement>;
	readonly slot: Slot;
	readonly shape: Shape | null;
	readonly label: string | null;
	readonly origin: OriginKey | null;
};

type Arrival = Pick<Seen, 'lens' | 'announcements'> & {
	readonly label: string;
	readonly shape: Shape;
	readonly origin: OriginKey;
};

// What tells one origin from another: the source string, else the tree.
type OriginKey = string | SexpSequence;

type Reporter = (path: SexpPath | null) => void;

/**
 * Render the six regions in their fixed order: the lens's content, and the
 * stage with its trail, its drawing and, where seated, the source pane,
 * crossing what the learner points at in the drawing back.
 *
 * @remarks
 * `./DOCS.md` § Execution phases, phases 1–11, as rendered here; every
 * decision is a callee's, and this view only wires them.
 *
 * **The regions.** One `<div class="exercise" id={id}>` holding six
 * `<section>`s, always all six and in this order, each with
 * `data-region` its name and `id` `` `${id}-${name}` ``: `task`, `status`,
 * `stage`, `feedback`, `controls`, `help`. An empty region keeps its place.
 * `task`, `status` and the lens's `help` reach the page as given.
 *
 * - **controls** holds one `Disclosure` (`id`
 *   `` `${id}-controls-disclosure` ``, summary `controls`) — shut on arrival
 *   — holding the `DrawingPicker` (`drawings`, `needs`, `hasSource` =
 *   `origin.source !== null`, `shape`, `drawingId`, `onShape`, `onDrawing` as
 *   given) and then `Knobs` (`knobs`, `onKnob` as given).
 * - **help** holds one `Disclosure` (`id` `` `${id}-help-disclosure` ``,
 *   summary `how to read this`) — shut on arrival — holding, where the
 *   chosen drawing exists, its label in an `<h3>`, its `blurb` in a `<p>`
 *   and its `legend`, all before a `<div class="lens-help">` holding the
 *   lens's `help`; the legend first, never after.
 * - **feedback** carries `aria-live="polite"` and holds the one message in
 *   the slot (below), or nothing: a `<p class="feedback-message">` with
 *   `data-tone` the message's `tone` and its `message` as text, then — where
 *   `detail` is non-null — a `Disclosure` (`id`
 *   `` `${id}-feedback-detail` ``, summary `details`) holding `detail` as
 *   text in a `<p>`.
 *
 * **The chosen drawing** is the member of `drawings` whose `id` is
 * `drawingId`. Its offer is the one for it of
 * `offerDrawings(drawings, shape, needs, hasSource)`. The stage, in order:
 * the trail, then a `<div class="stage-body">` holding the picture, then the
 * pane where seated.
 *
 * - **The trail** — `PathTrail` over the elements tree with `handed.focus`
 *   and `onFocus` — renders only while `handed.focus` is non-null.
 * - **The picture.** Where `drawingId` names no member of `drawings`, a
 *   `<p class="stage-says">` reads `no drawing is chosen`. Where the chosen
 *   drawing has no offer (the lens cannot use it), it reads
 *   `` `${label} is not offered in this exercise` ``. Where its offer is not
 *   enabled, it reads `` `${label} draws only the ${other} shape` ``,
 *   `other` the one shape its `draws.shapes` holds. Otherwise the drawing is
 *   drawn: `stageDrawing` over `{ mode, expandAbbreviations, weightMetric,
 *   elements, onScreen, handed }` and `draws`, and `render` handed the staged
 *   `properties` with `onHover` and `onSelect` crossing back (below), inside
 *   a `<div class="stage-drawing">`. Only a drawn picture is staged.
 * - **Paint.** The stage body lays the drawing and the pane side by side,
 *   wrapping on a narrow page; a drawing wider than the page scrolls in its
 *   own box (`./exercise.css`).
 * - **The source pane** — `SourcePane` over the elements facts, `handed`,
 *   and the lens's own `onHover` and `onSelect`, uncrossed — is seated only
 *   beside a drawn picture, and only where all hold: `needs.sourceShown`;
 *   the origin has a source; `mode` is `'full'`; the chosen drawing's
 *   `draws.needsSource` is false; `needs.channels` has no `'blank'`; and no
 *   member of `handed.annotations` is a blank.
 *
 * **Gather.** The elements facts are `gatherSourceFacts(origin, 'elements',
 * mode)`; the on-screen facts are the same record where `shape` is
 * `'elements'`, else `gatherSourceFacts(origin, shape, mode)`. Both are
 * gathered again only when `shape` or `mode` changes, or the origin does —
 * compared by its `source` string where it has one (the skim is the source's,
 * so a lens handing a fresh `{ source, skim }` each render re-gathers
 * nothing), and by `tree` identity for a synthetic tree. ⚠ Stated limit: a
 * host that builds a fresh synthetic tree every render re-gathers every
 * render, and the drawing is handed a fresh tree each time — a cost in time,
 * not a defect; a host keeps its tree stable.
 *
 * **Crossing back.** A path the drawing reports is crossed by
 * `crossByRoute(path, route, 'elements')`, `route` the staged one. `null` goes
 * to the lens as `null`. A hover that crosses calls `onHover` with the crossed
 * path; one that declines calls `onHover(null)`, and is never announced. A
 * click that crosses calls `onSelect` with the crossed path; one that
 * declines calls nothing — the lens's selection stands — and puts
 * `announce([{ carries: 'click', path, reason }], label, shape)` in the slot.
 *
 * **The slot — one message, the latest wins**, kept here across renders. On
 * each render, the lens's `feedback` is compared by value (`tone`, `message`,
 * `detail`) with the one it handed on the render before, and the staged
 * announcements by value, in order, with the ones staged on the render
 * before (none on the first render, and none where no picture is drawn):
 *
 * 1. a lens message that changed to a message takes the slot;
 * 2. announcements that changed, to some, take the slot as
 *    `announce(announcements, label, shape)` — and, both changing on one
 *    render, they win; announcements unchanged by value that the slot holds
 *    are said again, in place, where the drawing's label or the shape changed;
 * 3. a change to nothing — the lens's message to `null`, or the
 *    announcements to none — empties the slot only where the slot holds that
 *    source's own message;
 * 4. a click that cannot cross always takes the slot, as an event.
 *
 * A click's announcement belongs to neither source: no change to nothing
 * empties it, but the learner's next shape change, or a change of the source
 * or, where there is none, of the synthetic tree, does — it is no longer the
 * latest event.
 *
 * Nothing unchanged retakes the slot: a lens handing a fresh but equal
 * `Feedback` each render never steals it back from a click's announcement.
 *
 * Every text — labels, the lens's strings, the messages — reaches the page
 * as text, never markup.
 *
 * @remarks No property tests: UI component.
 *
 * @remarks No Stryker: UI component.
 */
export default function Exercise(properties: ExerciseProperties): ReactElement {
	const {
		id,
		task,
		status,
		help,
		feedback,
		knobs,
		onKnob,
		drawings,
		drawingId,
		needs,
		onDrawing,
		origin,
		shape,
		onShape,
		mode,
		expandAbbreviations,
		weightMetric,
		handed,
		onHover,
		onSelect,
		onFocus,
	} = properties;

	const { elements, onScreen } = useMemo(
		() => gather(origin, shape, mode),
		// Keyed by the source string, or a synthetic tree's identity: a lens
		// may hand a fresh `{ source, skim }` every render.
		[origin.source, origin.source === null ? origin.tree : null, shape, mode],
	);
	const hasSource = elements.source !== null;
	const chosen = drawings.find((drawing) => drawing.id === drawingId);
	const offers = offerDrawings(drawings, shape, needs, hasSource);
	const picture = pictureOf(
		chosen,
		offers.find((offer) => offer.drawing === chosen),
		{
			mode,
			expandAbbreviations,
			weightMetric,
			elements,
			onScreen,
			handed,
		},
	);

	const label = chosen === undefined ? '' : chosen.label;
	const [seen, setSeen] = useState<Seen>(FRESH);
	const settled = settle(seen, {
		lens: feedback,
		announcements:
			picture.kind === 'drawn' ? picture.staged.announcements : NONE,
		label,
		shape,
		origin: origin.source === null ? origin.tree : origin.source,
	});
	if (settled !== seen) {
		setSeen(settled);
	}

	function takeClick(path: SexpPath, reason: DeclineReason): void {
		const clicked = announce(
			[{ carries: 'click', path, reason }],
			label,
			shape,
		);
		setSeen((current) =>
			Object.freeze({
				...current,
				slot: Object.freeze({ feedback: clicked, owner: 'click' as const }),
			}),
		);
	}

	const paneFacts = seatedFacts(picture, properties, elements);

	return (
		<div className="exercise" id={id}>
			<section data-region="task" id={`${id}-task`}>
				{task}
			</section>
			<section data-region="status" id={`${id}-status`}>
				{status}
			</section>
			<section data-region="stage" id={`${id}-stage`}>
				{handed.focus === null ? null : (
					<PathTrail
						tree={elements.tree}
						path={handed.focus}
						onFocus={onFocus}
					/>
				)}
				<div className="stage-body">
					{picture.kind === 'says' ? (
						<p className="stage-says">{picture.text}</p>
					) : (
						drawPicture(picture, onHover, onSelect, takeClick)
					)}
					{paneFacts === null ? null : (
						<SourcePane
							facts={paneFacts}
							handed={handed}
							onHover={onHover}
							onSelect={onSelect}
						/>
					)}
				</div>
			</section>
			<section data-region="feedback" id={`${id}-feedback`} aria-live="polite">
				{settled.slot.feedback === null
					? null
					: showFeedback(id, settled.slot.feedback)}
			</section>
			<section data-region="controls" id={`${id}-controls`}>
				<Disclosure id={`${id}-controls-disclosure`} summary="controls">
					<DrawingPicker
						drawings={drawings}
						needs={needs}
						hasSource={hasSource}
						shape={shape}
						drawingId={drawingId}
						onShape={onShape}
						onDrawing={onDrawing}
					/>
					<Knobs knobs={knobs} onKnob={onKnob} />
				</Disclosure>
			</section>
			<section data-region="help" id={`${id}-help`}>
				<Disclosure id={`${id}-help-disclosure`} summary="how to read this">
					{chosen === undefined ? null : readDrawing(chosen)}
					<div className="lens-help">{help}</div>
				</Disclosure>
			</section>
		</div>
	);
}

const NONE: ReadonlyArray<Announcement> = Object.freeze([]);

const EMPTY: Slot = Object.freeze({ feedback: null, owner: null });

const FRESH: Seen = Object.freeze({
	lens: null,
	announcements: NONE,
	slot: EMPTY,
	shape: null,
	label: null,
	origin: null,
});

function gather(origin: Origin, shape: Shape, mode: DrawingMode): Gathered {
	// Rule 8 of `gatherSourceFacts`: its `shape` is the argument, `'elements'`.
	const elements = gatherSourceFacts(origin, 'elements', mode) as ElementsFacts;
	return Object.freeze({
		elements,
		onScreen:
			shape === 'elements' ? elements : gatherSourceFacts(origin, shape, mode),
	});
}

function pictureOf(
	chosen: Drawing | undefined,
	offer: DrawingOffer | undefined,
	input: StageInput,
): Picture {
	if (chosen === undefined) {
		return { kind: 'says', text: 'no drawing is chosen' };
	}
	if (offer === undefined) {
		return {
			kind: 'says',
			text: `${chosen.label} is not offered in this exercise`,
		};
	}
	if (!offer.enabled) {
		return {
			kind: 'says',
			text: `${chosen.label} draws only the ${chosen.draws.shapes[0]} shape`,
		};
	}
	return {
		kind: 'drawn',
		drawing: chosen,
		staged: stageDrawing(input, chosen.draws),
	};
}

function drawPicture(
	picture: Extract<Picture, { kind: 'drawn' }>,
	onHover: Reporter,
	onSelect: Reporter,
	onDeclined: (path: SexpPath, reason: DeclineReason) => void,
): ReactElement {
	const Render = picture.drawing.render;
	const { route } = picture.staged;
	return (
		<div className="stage-drawing">
			<Render
				{...picture.staged.properties}
				onHover={crossedHover(route, onHover)}
				onSelect={crossedSelect(route, onSelect, onDeclined)}
			/>
		</div>
	);
}

function crossedHover(route: CrossingRoute, onHover: Reporter): Reporter {
	return function hover(path) {
		if (path === null) {
			onHover(null);
			return;
		}
		const crossing = crossByRoute(path, route, 'elements');
		onHover(crossing.kind === 'crossed' ? crossing.path : null);
	};
}

function crossedSelect(
	route: CrossingRoute,
	onSelect: Reporter,
	onDeclined: (path: SexpPath, reason: DeclineReason) => void,
): Reporter {
	return function select(path) {
		if (path === null) {
			onSelect(null);
			return;
		}
		const crossing = crossByRoute(path, route, 'elements');
		if (crossing.kind === 'crossed') {
			onSelect(crossing.path);
			return;
		}
		onDeclined(path, crossing.reason);
	};
}

// The pane is seated beside a drawn picture only (`./README.md` § The source
// pane); it reads the elements facts, so the guard names what it needs of them.
function seatedFacts(
	picture: Picture,
	properties: ExerciseProperties,
	elements: ElementsFacts,
): SourcedFacts | null {
	const { needs, mode, handed } = properties;
	if (picture.kind !== 'drawn' || !needs.sourceShown || mode !== 'full') {
		return null;
	}
	const blanked =
		needs.channels.includes('blank') ||
		handed.annotations.some((annotation) => annotation.as === 'blank');
	if (picture.drawing.draws.needsSource || blanked) {
		return null;
	}
	return isSourced(elements) ? elements : null;
}

function isSourced(facts: ElementsFacts): facts is SourcedFacts {
	return facts.source !== null && facts.spans !== null;
}

function readDrawing(drawing: Drawing): ReactElement {
	const Legend = drawing.legend;
	return (
		<>
			<h3>{drawing.label}</h3>
			<p>{drawing.blurb}</p>
			<Legend />
		</>
	);
}

function showFeedback(id: string, feedback: Feedback): ReactElement {
	return (
		<>
			<p className="feedback-message" data-tone={feedback.tone}>
				{feedback.message}
			</p>
			{feedback.detail === null ? null : (
				<Disclosure id={`${id}-feedback-detail`} summary="details">
					<p>{feedback.detail}</p>
				</Disclosure>
			)}
		</>
	);
}

// The slot: what this render's two sources changed from what the render before
// handed, and who now holds the one message. The same `seen` back means
// nothing changed.
function settle(seen: Seen, arrival: Arrival): Seen {
	const { lens, announcements } = arrival;
	const lensChanged = !sameFeedback(seen.lens, lens);
	const announcedChanged = !sameAnnouncements(
		seen.announcements,
		announcements,
	);
	const moved = seen.shape !== arrival.shape || seen.origin !== arrival.origin;
	const renamed = seen.label !== arrival.label || seen.shape !== arrival.shape;
	if (!lensChanged && !announcedChanged && !moved && !renamed) {
		return seen;
	}
	const held = heldAfter(seen, arrival, moved, renamed);
	return Object.freeze({
		lens,
		announcements,
		slot: slotAfter(held, arrival, lensChanged, announcedChanged),
		shape: arrival.shape,
		label: arrival.label,
		origin: arrival.origin,
	});
}

// What the slot holds before this render's changes: a click is the latest
// event only until the learner moves on; announcements unchanged by value are
// said again where the drawing or the shape they name changed.
function heldAfter(
	seen: Seen,
	arrival: Arrival,
	moved: boolean,
	renamed: boolean,
): Slot {
	const { slot } = seen;
	const { announcements, label, shape } = arrival;
	if (moved && slot.owner === 'click') {
		return EMPTY;
	}
	if (slot.owner === 'announcements' && renamed) {
		return Object.freeze({
			feedback: announce(announcements, label, shape),
			owner: 'announcements' as const,
		});
	}
	return slot;
}

function slotAfter(
	slot: Slot,
	arrival: Arrival,
	lensChanged: boolean,
	announcedChanged: boolean,
): Slot {
	const { lens, announcements, label, shape } = arrival;
	if (announcedChanged && announcements.length > 0) {
		return Object.freeze({
			feedback: announce(announcements, label, shape),
			owner: 'announcements' as const,
		});
	}
	if (lensChanged && lens !== null) {
		return Object.freeze({ feedback: lens, owner: 'lens' as const });
	}
	const lensGone = lensChanged && slot.owner === 'lens';
	const announcedGone = announcedChanged && slot.owner === 'announcements';
	return lensGone || announcedGone ? EMPTY : slot;
}

function sameFeedback(a: Feedback | null, b: Feedback | null): boolean {
	if (a === null || b === null) {
		return a === b;
	}
	return a.tone === b.tone && a.message === b.message && a.detail === b.detail;
}

function sameAnnouncements(
	a: ReadonlyArray<Announcement>,
	b: ReadonlyArray<Announcement>,
): boolean {
	return (
		a.length === b.length &&
		a.every((one, index) => sameAnnouncement(one, b[index]))
	);
}

function sameAnnouncement(a: Announcement, b: Announcement): boolean {
	if (a.carries === 'annotation') {
		return (
			b.carries === 'annotation' &&
			a.reason === b.reason &&
			a.annotation.as === b.annotation.as &&
			sameTarget(a.annotation.target, b.annotation.target)
		);
	}
	return (
		b.carries !== 'annotation' &&
		b.carries === a.carries &&
		a.reason === b.reason &&
		a.path === b.path
	);
}

function sameTarget(a: Target, b: Target): boolean {
	if (a.kind === 'at') {
		return b.kind === 'at' && a.path === b.path;
	}
	return b.kind === 'before' && a.parent === b.parent && a.index === b.index;
}
