import React, { useMemo } from 'react';
import type { ReactElement } from 'react';

import indexSource from '../../../../lib/shapes/index-source.js';
import segmentSource from '../../../../lib/shapes/segment-source.js';
import type { SexpPath, SpansByPath } from '../../../../lib/skimming/types.js';
import type SourceFacts from '../types/source-facts.js';

import lightSource from './light-source.js';
import type HandedPaths from './types/handed-paths.js';
import type LitSegment from './types/lit-segment.js';

import './source-pane.css';

type SourcePaneProperties = {
	readonly facts: SourceFacts & {
		readonly shape: 'elements';
		readonly source: string;
		readonly spans: SpansByPath;
	};
	readonly handed: HandedPaths;
	readonly onHover: (path: SexpPath | null) => void;
	readonly onSelect: (path: SexpPath | null) => void;
};

/**
 * Show the source as typed beside the drawing, lit, each segment reporting its
 * owner in the elements grammar when pointed at.
 *
 * @remarks
 * `facts` are the elements source facts — never the on-screen ones — and
 * `handed` the lens's paths, in the elements grammar already: nothing here
 * crosses a shape (`./README.md` § The source pane). Whether the pane is
 * seated at all is the exercise's choice, not this view's.
 *
 * **Segments.** `segmentSource(facts.source, indexSource(facts.source,
 * facts.tree, facts.spans), facts.failures)`, computed again only when one of
 * `facts.source`, `facts.tree`, `facts.spans` or `facts.failures` changes by
 * identity — a new `facts` object holding the same four, or a new `handed`,
 * does not cut the source again. Each render lights them with
 * `lightSource(segments, facts.spans, handed)`; this view decides nothing
 * about what is lit.
 *
 * **Markup.** One `<pre class="source-pane" aria-label="source">` holding
 * one `<span>` per lit segment, in their order, and nothing else — so the pane's text is the
 * source exactly. A span's text is its segment's `text`, as text, never markup:
 * a source holding `<b>` renders the characters, no element. A span's `class`
 * is the names of its segment's true facts, among `lit`, `exact`, `outside`
 * and `broken`, in that order, space-separated, and the attribute is absent
 * where none is true. A span carries `data-path` = its segment's `path` where
 * the segment has an owner, and no `data-path` where it has none. An empty
 * source renders the `<pre>` with no span.
 *
 * **Paint.** `./source-pane.css`, imported here, paints the pane: a rule for
 * each of the four classes, scoped under `.source-pane`, its colours only the
 * page variables the tree's sheet reads (`--line`, `--lit-line`, `--lit-bg`,
 * `../tree/tree.css`), each with the tree's fallback. The `<pre>` keeps
 * `white-space: pre` and scrolls (`overflow: auto`) where a line is wider than
 * the pane.
 *
 * **Pointing.** Every span's `onMouseEnter` calls `onHover(segment.path)` —
 * its owner, or `null` for a segment no node owns (whitespace and comments
 * between top-level forms) — each time, never filtered against `handed`; the
 * `<pre>`'s `onMouseLeave` calls `onHover(null)`. No span has an
 * `onMouseLeave`: the pointer crossing from one span to the next leaves the
 * first span but not the pane, so a span's leave would report `null` between
 * two adjacent segments. A click on a span calls
 * `onSelect(segment.path)` — its owner or `null` — whether or not it is the
 * lens's selection: what a second click means is the lens's. The pane holds
 * no state of its own and reports nothing else.
 *
 * Pointer only: no span is focusable and no key does anything — the keyboard's
 * way to a node is the drawing and the trail (`./README.md` § The source pane,
 * a stated limit). A segment's `residue` is not painted — a stated limit: an
 * inner comment lights as its form.
 *
 * @remarks No property tests: UI component.
 *
 * @remarks No Stryker: UI component.
 */
export default function SourcePane({
	facts,
	handed,
	onHover,
	onSelect,
}: SourcePaneProperties): ReactElement {
	const { source, tree, spans, failures } = facts;
	const segments = useMemo(
		() => segmentSource(source, indexSource(source, tree, spans), failures),
		[source, tree, spans, failures],
	);
	const lit = lightSource(segments, spans, handed);

	function renderSpan(segment: LitSegment): ReactElement {
		return (
			<span
				key={segment.start}
				className={classOf(segment)}
				data-path={segment.path ?? undefined}
				onMouseEnter={() => onHover(segment.path)}
				onClick={() => onSelect(segment.path)}
			>
				{segment.text}
			</span>
		);
	}

	return (
		<pre
			className="source-pane"
			aria-label="source"
			onMouseLeave={() => onHover(null)}
		>
			{lit.map(renderSpan)}
		</pre>
	);
}

function classOf(segment: LitSegment): string | undefined {
	const names = [
		segment.lit ? 'lit' : '',
		segment.exact ? 'exact' : '',
		segment.outside ? 'outside' : '',
		segment.broken ? 'broken' : '',
	].filter((name) => name !== '');
	return names.length === 0 ? undefined : names.join(' ');
}
