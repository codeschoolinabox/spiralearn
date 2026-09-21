/**
 * @file The engine's built-bundle gate page — the standing production
 * catcher the `'script'` axis's Phase-1 close created (BRIEF § 12, last
 * bullet; option C ruled by the human 2026-09-11, and KEPT by the same
 * ruling as the permanent route prerequisite 3 needed). Driven against
 * a production `npm run build` by the playwright driver
 * (`.planning-handoffs/engine-script-axis/drive-gate-page.mjs`): the
 * fast test tier builds its own classic worker, so it is structurally
 * blind to webpack ceasing to strip `{ type: 'module' }` — this page
 * lets the PRODUCTION bundler decide, then runs a genuine script
 * through the engine inside the page it shipped.
 */

import Layout from '@theme/Layout';
import React from 'react';

import evaluate from '@site/src/lib/study-lenses/languages/js/lib/engine/evaluate.js';
import REFERENCE_THREAD_LOGIC from '@site/src/lib/study-lenses/languages/js/lib/engine/testing/reference-thread-logic.js';

const PROGRAM =
	'var reached = 1;' +
	'emit([typeof importScripts, globalThis.reached, this === globalThis]);';

export default function EngineScriptAxisGate(): React.ReactElement {
	const [report, setReport] = React.useState('running…');

	React.useEffect(function runGate() {
		const handle = evaluate({
			code: PROGRAM,
			// Inline `new Worker(new URL(...))` — the adjacency webpack's
			// static worker detection needs; the production build decides
			// the worker's type (it strips `{ type: 'module' }` and emits
			// the chunk classic, which is what this page measures).
			workerFactory: () =>
				new Worker(
					new URL(
						'../lib/study-lenses/languages/js/lib/engine/testing/test-worker-entry.ts',
						import.meta.url,
					),
					{ type: 'module' },
				),
			threadLogic: REFERENCE_THREAD_LOGIC,
			execution: 'script',
			seconds: 10,
		});
		void handle.result.then(function render({ items, settlement }) {
			setReport(
				JSON.stringify(
					{
						items,
						outcome: settlement.outcome,
						haltOrigin: settlement.haltOrigin ?? null,
						error: settlement.error ?? null,
					},
					null,
					2,
				),
			);
		});
	}, []);

	return (
		<Layout title="engine script-axis gate">
			<main style={{ padding: '2rem' }}>
				<h1>engine `script` axis — built-bundle gate</h1>
				<pre>{report}</pre>
			</main>
		</Layout>
	);
}
