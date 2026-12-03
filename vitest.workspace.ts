import { build } from 'esbuild';
import path from 'node:path';
import { defineWorkspace } from 'vitest/config';

const alias = {
	'@utils': path.resolve(__dirname, 'src/lib/utils'),
	// `@site/` is Docusaurus's webpack alias pointing at the site root;
	// unit tests need it too so cross-tree imports (`@site/src/plugins/...`)
	// resolve. Production Docusaurus provides the same alias via its
	// webpack config.
	'@site': path.resolve(__dirname, ''),
	// Docusaurus `BrowserOnly` + `CodeBlock` are runtime-provided by the
	// Docusaurus bundle; in tests we stub them to render their children
	// (BrowserOnly) or a plain <pre> (CodeBlock) so component tests run
	// under jsdom without Docusaurus's build-time module resolution.
	'@docusaurus/BrowserOnly': path.resolve(
		__dirname,
		'vitest-stubs/docusaurus-BrowserOnly.tsx',
	),
	'@theme/CodeBlock': path.resolve(
		__dirname,
		'vitest-stubs/theme-CodeBlock.tsx',
	),
};

export default defineWorkspace([
	{
		resolve: { alias },
		test: {
			name: 'unit',
			// jsdom's Range has no geometry; CodeMirror's text measure needs it.
			setupFiles: ['vitest-stubs/jsdom-range-layout.ts'],
			include: [
				'src/{lib,plugins}/**/*.test.{ts,tsx}',
				// Local ESLint rules (tooling) live outside src/; their
				// RuleTester suites run in the unit project too.
				'eslint-rules/**/*.test.ts',
				// Repo tooling scripts (governance checker etc.) — same
				// tooling-outside-src precedent as eslint-rules.
				'scripts/**/*.test.ts',
			],
			exclude: [
				'src/lib/**/*.browser.test.ts',
				// The deprecated trees are kept on disk for reference only;
				// their suites are not a gate.
				'src/lib/*--deprecated*/**',
				// Directories on the package's earlier model, which may be broken and gate nothing.
				// Each is left out of type-checking, linting and the unit project, in the
				// same lines and order in tsconfig.json, eslint.config.mjs and
				// vitest.workspace.ts; a directory on the language-agnostic model has no block here.
				// The JavaScript language directory.
				'src/lib/study-lenses/languages/js/**',
				// The Scheme language directory.
				'src/lib/study-lenses/languages/scm/**',
				// The lenses' shared helpers.
				'src/lib/study-lenses/lenses/lib/**',
				// The parsons lens.
				'src/lib/study-lenses/lenses/parsons/**',
				// The writeme lens.
				'src/lib/study-lenses/lenses/writeme/**',
				// The orchestrator's own files.
				'src/lib/study-lenses/orchestrate/*.ts',
				'src/lib/study-lenses/orchestrate/*.tsx',
				// The orchestrator's editor.
				'src/lib/study-lenses/orchestrate/editor/**',
				// The orchestrator's event bus.
				'src/lib/study-lenses/orchestrate/event-bus/**',
				// The orchestrator's generator.
				'src/lib/study-lenses/orchestrate/generator/**',
				// The orchestrator's guide.
				'src/lib/study-lenses/orchestrate/guide/**',
				// The orchestrator's level controls.
				'src/lib/study-lenses/orchestrate/level-ui/**',
				// The orchestrator's helpers.
				'src/lib/study-lenses/orchestrate/lib/**',
				// The orchestrator's phases panel.
				'src/lib/study-lenses/orchestrate/phases-panel/**',
				// The orchestrator's rail.
				'src/lib/study-lenses/orchestrate/rail/**',
				// The orchestrator's tests.
				'src/lib/study-lenses/orchestrate/tests/**',
				// The deprecated evaluators.
				'src/lib/study-lenses/evaluators-deprecated/**',
				// The engine gate page.
				'src/pages/engine-script-axis-gate.tsx',
				// The see-the-tree preview page.
				'src/pages/see-the-tree-preview.tsx',
				// The slot-fill preview page.
				'src/pages/slot-fill-preview.tsx',
				// WHY env-gated: check:merge exports skip to its steps when the
				// branch changes no tooling path, so the scripts/ tests (a third
				// of the unit files) are not re-run for a branch they cannot
				// affect; unset, they run as before.
				...(process.env.CHECK_MERGE_TOOLING_TESTS === 'skip'
					? ['scripts/**']
					: []),
			],
			environment: 'node',
			// WHY server.deps.inline for CM packages: CodeMirror 6 uses
			// instanceof checks on its Extension class. Vitest's default
			// externalization can load @codemirror/state twice (once via
			// Vite transform for files we own, once via Node ESM for deps
			// in node_modules), breaking the instanceof check with
			// "Unrecognized extension value in extension set". Inlining
			// forces single-instance loading through Vite's transformer.
			// See https://vitest.dev/config/#server-deps-inline
			server: {
				deps: {
					// WHY inline these: CodeMirror 6 uses instanceof checks on its
					// Extension class. Without inlining, Vitest's Node ESM loader
					// can resolve @codemirror/state twice (once via the codemirror
					// meta-package's internal import, once via our direct import),
					// breaking the instanceof check with "Unrecognized extension
					// value in extension set". Inlining forces single-instance
					// loading through Vite's transformer.
					inline: [/^@codemirror\//, 'codemirror'],
				},
			},
		},
	},
	{
		resolve: { alias },
		optimizeDeps: {
			include: ['acorn', 'aran', 'astring', 'estree-walker'],
		},
		plugins: [
			{
				name: 'coop-coep-headers',
				configureServer(server) {
					server.middlewares.use(function coopCoep(_req, res, next) {
						res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
						res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
						next();
					});
				},
			},
			// WHY a build step in test config: the engine's classic-worker test
			// tier needs its worker entry as an import-free classic script, and
			// Vite dev serves worker files as ES modules with no classic format.
			// So the entry is pre-bundled to an IIFE at server start — generated
			// here rather than committed so it can never go stale against the
			// worker sources it inlines. The bundle is gitignored; see
			// src/lib/study-lenses/languages/js/lib/engine/testing/DOCS.md for the rationale.
			{
				name: 'engine-classic-worker-bundle',
				async buildStart() {
					await build({
						entryPoints: [
							path.resolve(
								__dirname,
								'src/lib/study-lenses/languages/js/lib/engine/testing/test-worker-entry.ts',
							),
						],
						bundle: true,
						format: 'iife',
						target: 'es2022',
						outfile: path.resolve(
							__dirname,
							'src/lib/study-lenses/languages/js/lib/engine/testing/test-worker-entry.bundle.js',
						),
					});
				},
			},
		],
		test: {
			name: 'browser',
			include: ['src/lib/**/*.browser.test.ts'],
			// WHY sequential + retry: browser tests spawn Workers with
			// SharedArrayBuffer pause protocol. Running test files in
			// parallel exhausts the browser's Worker thread pool, causing
			// postMessage delivery failures. Sequential execution + retry
			// handles the rare single-Worker scheduling delay.
			fileParallelism: false,
			retry: 2,
			browser: {
				enabled: true,
				name: 'chromium',
				provider: 'playwright',
				headless: true,
				providerOptions: {
					launch: {
						args: ['--enable-features=SharedArrayBuffer'],
					},
				},
			},
		},
	},
]);
