import type { ReactElement } from 'react';

import type ExerciseProperties from './types/exercise-properties.js';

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
 *    render, they win;
 * 3. a change to nothing — the lens's message to `null`, or the
 *    announcements to none — empties the slot only where the slot holds that
 *    source's own message;
 * 4. a click that cannot cross always takes the slot, as an event.
 *
 * A click's announcement belongs to neither source: no change to nothing
 * empties it.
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
export default function Exercise(
	_properties: ExerciseProperties,
): ReactElement {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
