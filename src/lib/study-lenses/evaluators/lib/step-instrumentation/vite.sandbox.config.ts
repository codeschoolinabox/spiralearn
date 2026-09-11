/**
 * @file Vite dev-server config for step-instrumentation's sandbox page:
 * serves the COOP/COEP headers SharedArrayBuffer requires. Rooted at the
 * whole study-lenses package (the engine config's own precedent) so the
 * module's sibling and @utils imports resolve without path gymnastics.
 *
 * Usage: npx vite --config src/lib/study-lenses/evaluators/lib/step-instrumentation/vite.sandbox.config.ts
 * then open  /evaluators/lib/step-instrumentation/sandbox.html
 */

import path from 'node:path';

import { defineConfig } from 'vite';

export default defineConfig({
	root: 'src/lib/study-lenses',
	resolve: {
		alias: {
			'@utils': path.resolve('src/lib/utils'),
		},
	},
	server: {
		headers: {
			'Cross-Origin-Opener-Policy': 'same-origin',
			'Cross-Origin-Embedder-Policy': 'require-corp',
		},
	},
});
