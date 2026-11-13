import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import Sandbox from './sandbox.jsx';
import type CorpusProgram from './types/corpus-program.js';

/**
 * Mount the bench in the page's host element, over the corpus the dev server
 * bundled.
 *
 * @remarks
 * `createRoot(host)` and one render of `<Sandbox corpus={corpus} />` inside
 * `<StrictMode>`. The dev server's page calls it once, on load.
 */
export default function mountSandbox(
	host: Element,
	corpus: ReadonlyArray<CorpusProgram>,
): void {
	createRoot(host).render(
		<StrictMode>
			<Sandbox corpus={corpus} />
		</StrictMode>,
	);
}
