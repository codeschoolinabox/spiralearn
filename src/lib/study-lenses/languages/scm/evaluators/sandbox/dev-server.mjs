/**
 * @file Dev server for the Scheme evaluators' bench: bundles the real
 * evaluator, the real reader and the bench, bundles the corpus beside them,
 * serves the page, and reloads the browser whenever the bundle changes.
 *
 * The page runs the ACTUAL modules, never a re-implementation: what it prints
 * is what the evaluator emits.
 *
 * Run it with `node src/lib/study-lenses/languages/scm/evaluators/sandbox/dev-server.mjs`
 * from the repo root, then open the URL it prints. Save a file the bundle
 * imports, or edit, add or move a program under `spiralearn/scheming/`, and
 * the browser reloads once the bundle changes.
 */

import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import * as esbuild from 'esbuild';

const SANDBOX_DIRECTORY = dirname(fileURLToPath(import.meta.url));
const REPOSITORY_ROOT = join(
	SANDBOX_DIRECTORY,
	'..',
	'..',
	'..',
	'..',
	'..',
	'..',
	'..',
);
const CORPUS_DIRECTORY = join(REPOSITORY_ROOT, 'spiralearn', 'scheming');
// 5179 is `scm/sandbox/`'s, 5181 `scm/levels/sandbox/`'s, 5182
// `scm/lenses/sandbox/`'s; this bench takes 5183.
const PORT = 5183;

// A throw at mount — a stub still saying "not implemented" — is shown on the
// page instead of leaving it blank.
const ENTRY = [
	"import corpus from 'corpus';",
	"import mountSandbox from './mount-sandbox.js';",
	"const host = document.getElementById('root');",
	'if (host !== null) {',
	'  try { mountSandbox(host, corpus); }',
	'  catch (error) { host.replaceChildren(String(error)); }',
	'}',
].join('\n');

/**
 * Every corpus program, read from disk at build time: one directory per level,
 * each `*.scm` in it a program. Sorted, so the picker's order is stable. The
 * levels and lenses benches read the corpus the same way (README § Stated
 * limits).
 */
function readCorpus() {
	const levels = readdirSync(CORPUS_DIRECTORY, { withFileTypes: true })
		.filter((entry) => entry.isDirectory())
		.map((entry) => entry.name)
		.sort();

	return levels.flatMap((level) =>
		readdirSync(join(CORPUS_DIRECTORY, level))
			.filter((file) => file.endsWith('.scm'))
			.sort()
			.map((file) => ({
				level,
				file,
				path: join(CORPUS_DIRECTORY, level, file),
			})),
	);
}

/**
 * A virtual `corpus` module: the corpus programs as data, rebuilt when a
 * program is edited (`watchFiles`) or added or moved (`watchDirs`).
 */
const corpusPlugin = {
	name: 'scm-evaluators-corpus',
	setup(build) {
		build.onResolve({ filter: /^corpus$/ }, () => ({
			path: 'corpus',
			namespace: 'scm-evaluators-corpus',
		}));

		build.onLoad({ filter: /.*/, namespace: 'scm-evaluators-corpus' }, () => {
			const programs = readCorpus();
			const levels = [...new Set(programs.map((program) => program.level))];
			const data = programs.map(({ level, file, path }) => ({
				level,
				file,
				source: readFileSync(path, 'utf8'),
			}));

			return {
				contents: `export default ${JSON.stringify(data)};`,
				loader: 'js',
				watchFiles: programs.map((program) => program.path),
				watchDirs: [
					CORPUS_DIRECTORY,
					...levels.map((level) => join(CORPUS_DIRECTORY, level)),
				],
			};
		});
	},
};

const context = await esbuild.context({
	stdin: {
		contents: ENTRY,
		resolveDir: SANDBOX_DIRECTORY,
		loader: 'ts',
		sourcefile: 'bench-entry.ts',
	},
	bundle: true,
	format: 'esm',
	outfile: join(SANDBOX_DIRECTORY, 'bench.bundle.js'),
	// Never written to disk: esbuild's serve overlays the build output onto
	// `servedir` from memory, so no generated file lands in the tree.
	write: false,
	plugins: [corpusPlugin],
	logLevel: 'info',
});

await context.watch();

const { host, port } = await context.serve({
	servedir: SANDBOX_DIRECTORY,
	// This machine only: the bench is for the developer at it.
	host: '127.0.0.1',
	port: PORT,
});

console.log(`\n  The Scheme evaluators' bench → http://${host}:${port}/\n`);
console.log(
	'  Watching what the bundle imports and spiralearn/scheming/ — the page reloads whenever the bundle changes.\n',
);
