/**
 * @file Vite dev-server config for step-instrumentation's sandbox page:
 * serves the COOP/COEP headers SharedArrayBuffer requires. Rooted at the
 * whole study-lenses package (the engine config's own precedent) so the
 * module's sibling and @utils imports resolve without path gymnastics.
 *
 * Usage: npx vite --config src/lib/study-lenses/languages/js/evaluators/lib/step-instrumentation/vite.sandbox.config.ts
 * then open  /evaluators/lib/step-instrumentation/sandbox.html
 */

import path from 'node:path';

import { defineConfig } from 'vite';

export default defineConfig({
	root: 'src/lib/study-lenses',
	// WHY include + a PRIVATE cacheDir (deviations from the run/intercept
	// config's bare shape): this sandbox is the one page importing a CJS
	// dependency that needs esbuild pre-bundling, and the repo's live tree
	// runs SEVERAL vite dev servers at once — they share the default
	// node_modules/.vite cache and clobber each other's pre-bundles, so
	// this page's @babel/standalone bundle kept vanishing between requests
	// (measured at the increment-3 🔍: the served import pointed at a
	// deps file a sibling server had just deleted).
	cacheDir: path.resolve('node_modules/.vite-step-instrumentation'),
	optimizeDeps: {
		include: ['@babel/standalone'],
	},
	resolve: {
		alias: {
			'@utils': path.resolve('src/lib/utils'),
		},
	},
	server: {
		headers: {
			'Cross-Origin-Opener-Policy': 'same-origin',
			'Cross-Origin-Embedder-Policy': 'require-corp',
			// WHY CORP too (a deviation from the run/intercept configs):
			// WebKit refuses a worker's module loads under require-corp
			// unless the responses carry it — same-origin included (measured
			// at the increment-3 🔍 on Safari/Darwin 25; Chromium never
			// needs it, which is why the vitest browser tier's plugin
			// doesn't). The script-axis campaign's page driver sets the
			// same header for the same reason (s15-drive-built-page.mjs).
			'Cross-Origin-Resource-Policy': 'same-origin',
		},
	},
});
