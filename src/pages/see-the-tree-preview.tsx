/**
 * @file Demo page for the `see-the-tree` lens: a Scheme program as its tree
 * beside its text, each lighting the other. The page stands in for the
 * orchestrator, which mounts only the lens contract's JavaScript form: it runs
 * the courier's moves for one Scheme snippet — ask the Scheme module, build the
 * embodiment, check the lens's gate — and mounts the lens's `main`, keyed by the
 * source so a new program starts afresh, with no pointing left over.
 *
 * **How to use** (after `npm run start`): open
 * `http://localhost:3000/spiralearn/see-the-tree-preview` (note the
 * `/spiralearn/` baseUrl), pick a program or type one, and point at the picture
 * or at the text.
 *
 * The page has no error boundary: a source past the reader's and skimmer's
 * stated limits — the Scheme module's README § Stated limits, its "skimmer's
 * and the reader's limits" bullet, which gives the numbers — throws while
 * rendering, or runs out of heap, and takes the page down. The lens's own
 * limits are in its README § Stated limits.
 *
 * @vitest-skip — Docusaurus auto-routes `src/pages/*.tsx`; this is a page, not a
 * unit test.
 */

import Layout from '@theme/Layout';
import React from 'react';

import type {
	Embodiment,
	ResolvedSnippet,
} from '@site/src/lib/study-lenses/contracts/embodiments/types.js';
import schemeModule from '@site/src/lib/study-lenses/languages/scm/embodiments/scm/index.js';
import seeTheTreeLens from '@site/src/lib/study-lenses/languages/scm/lenses/see-the-tree/index.jsx';

const SAMPLES: ReadonlyArray<{
	readonly label: string;
	readonly source: string;
}> = Object.freeze([
	{ label: 'square', source: '(define (square x) (* x x))' },
	{ label: 'a broken square', source: '(define (square x) (* x x)' },
	{ label: 'a list', source: '(list 1 2 3)' },
	{ label: 'a quoted list', source: "'(1 2 (3 4))" },
]);

export default function SeeTheTreePreview(): React.JSX.Element {
	const [source, setSource] = React.useState<string>(SAMPLES[0].source);

	return (
		<Layout
			title="see-the-tree preview"
			description="See a Scheme program as its tree"
		>
			<main style={{ maxWidth: 860, margin: '2rem auto', padding: '0 1rem' }}>
				<h1>see-the-tree — read the program as the shape it is</h1>
				<p>
					Point at any part of the tree and the text it came from lights up;
					point at the text and its part of the tree lights up.
				</p>

				<label style={{ display: 'block', marginBottom: 8 }}>
					Program:{' '}
					<select
						value={
							SAMPLES.find((sample) => sample.source === source)?.source ?? ''
						}
						onChange={function onSampleChange(event) {
							if (event.target.value !== '') setSource(event.target.value);
						}}
					>
						{SAMPLES.map((sample) => (
							<option key={sample.label} value={sample.source}>
								{sample.label}
							</option>
						))}
						<option value="" disabled>
							(your own)
						</option>
					</select>
				</label>

				<label style={{ display: 'block', marginBottom: 16 }}>
					Or type one:
					<textarea
						value={source}
						onChange={function onSourceChange(event) {
							setSource(event.target.value);
						}}
						rows={4}
						style={{ width: '100%', fontFamily: 'monospace' }}
					/>
				</label>

				<div style={{ border: '1px solid #ccc', padding: '1rem' }}>
					<SeeTheTreeHost source={source} />
				</div>
			</main>
		</Layout>
	);
}

/** The courier's moves for one Scheme snippet, then the lens, keyed by its source. */
function SeeTheTreeHost({
	source,
}: {
	readonly source: string;
}): React.JSX.Element {
	const snippet: ResolvedSnippet = Object.freeze({
		source,
		lang: 'scm',
		goal: undefined,
	});
	// Both gates are total over their inputs (their JSDoc), so neither is guarded.
	if (!schemeModule.applicability(snippet)) {
		return <p>The Scheme module does not serve this snippet.</p>;
	}
	const built = schemeModule.build(snippet);
	if (isPromiseLike(built)) {
		return <p>This module builds asynchronously; this page does not wait.</p>;
	}
	const embodiment: Embodiment = built;
	if (!seeTheTreeLens.applicability(snippet, embodiment)) {
		return <p>The lens does not open this program.</p>;
	}
	return (
		<seeTheTreeLens.main
			key={source}
			snippet={snippet}
			embodiment={embodiment}
			config={seeTheTreeLens.config?.() ?? {}}
		/>
	);
}

function isPromiseLike(value: unknown): value is PromiseLike<unknown> {
	return (
		typeof value === 'object' &&
		value !== null &&
		typeof (value as { readonly then?: unknown }).then === 'function'
	);
}
