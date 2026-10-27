/**
 * @file Demo page for the `slot-fill` lens: a Scheme program with some of its
 * pieces lifted into a bank, for the learner to put back. The page stands in
 * for the orchestrator, which mounts only the lens contract's JavaScript form:
 * it runs the courier's moves for one Scheme snippet — ask the Scheme module,
 * build the embodiment, check the lens's gate — and mounts the lens's `main`,
 * keyed by the source so a new program starts a new board.
 *
 * **How to use** (after `npm run start`): open
 * `http://localhost:3000/spiralearn/slot-fill-preview` (note the `/spiralearn/`
 * baseUrl), pick a program or type one, and put the pieces back.
 *
 * The page has no error boundary: a source past the skimmer's stated limit
 * (about 100,000 `#;` before a form — the Scheme module's README § Stated
 * limits) throws while rendering and takes the page down.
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
import slotFillLens from '@site/src/lib/study-lenses/languages/scm/lenses/slot-fill/index.jsx';

const SAMPLES: ReadonlyArray<{
	readonly label: string;
	readonly source: string;
}> = Object.freeze([
	{ label: 'square', source: '(define (square x) (* x x))' },
	{
		label: 'factorial',
		source: '(define (fact n) (if (= n 0) 1 (* n (fact (- n 1)))))',
	},
	{ label: 'a quoted list', source: "(display '(1 2 (3 4)))" },
	{ label: 'a broken program', source: '(define (square x) (* x x)' },
]);

export default function SlotFillPreview(): React.JSX.Element {
	const [source, setSource] = React.useState<string>(SAMPLES[0].source);

	return (
		<Layout
			title="slot-fill preview"
			description="Put the pieces of a Scheme program back"
		>
			<main style={{ maxWidth: 860, margin: '2rem auto', padding: '0 1rem' }}>
				<h1>slot-fill — put the pieces back</h1>
				<p>
					Some pieces of a Scheme program are lifted out into a bank. Pick a
					piece, then the blank it belongs in — or the blank first, then the
					piece.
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
					<SlotFillHost source={source} />
				</div>
			</main>
		</Layout>
	);
}

/** The courier's moves for one Scheme snippet, then the lens, keyed by its source. */
function SlotFillHost({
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
	if (!slotFillLens.applicability(snippet, embodiment)) {
		return <p>The lens does not open this program.</p>;
	}
	return (
		<slotFillLens.main
			key={source}
			snippet={snippet}
			embodiment={embodiment}
			config={slotFillLens.config?.() ?? {}}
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
