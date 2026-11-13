/**
 * @file Dev server for the levels sandbox: bundles the real levels and the
 * real reader, bundles the corpus beside them, serves the page, and reloads the
 * browser on every save.
 *
 * The page runs the ACTUAL `scm/levels/` module, never a re-implementation: a
 * second statement of what a level admits would drift from the ladder.
 *
 * Run it with `node src/lib/study-lenses/languages/scm/levels/sandbox/dev-server.mjs`
 * from the repo root, then open the URL it prints. Edit a file the bundle
 * imports, edit a program, or add one to a level directory under
 * `spiralearn/scheming/`, and the browser reloads.
 */

import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import * as esbuild from 'esbuild';

const SANDBOX_DIRECTORY = dirname(fileURLToPath(import.meta.url));
const LEVELS_DIRECTORY = join(SANDBOX_DIRECTORY, '..');
const REPOSITORY_ROOT = join(
	LEVELS_DIRECTORY,
	'..',
	'..',
	'..',
	'..',
	'..',
	'..',
);
const CORPUS_DIRECTORY = join(REPOSITORY_ROOT, 'spiralearn', 'scheming');
// 5179 is `scm/sandbox/`'s; the sibling scm sandboxes take their own.
const PORT = 5181;

const ENTRY = [
	"export { default as LEVEL_KEYS } from './level-keys.js';",
	"export { default as collectDemands } from './collect-demands.js';",
	"export { default as makeLevel } from './make-level.js';",
	"export { default as findLowestLevel } from './find-lowest-level.js';",
	"export { default as read } from '../lib/reading/read.js';",
	"export { default as corpus } from 'corpus';",
].join('\n');

/**
 * Every corpus program, read from disk at build time: one directory per level,
 * each `*.scm` in it a program. Sorted, so the picker's order is stable.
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
 * program is edited (`watchFiles`) or a program is added
 * (`watchDirs`).
 */
const corpusPlugin = {
	name: 'scm-levels-corpus',
	setup(build) {
		build.onResolve({ filter: /^corpus$/ }, () => ({
			path: 'corpus',
			namespace: 'scm-levels-corpus',
		}));

		build.onLoad({ filter: /.*/, namespace: 'scm-levels-corpus' }, () => {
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
		resolveDir: LEVELS_DIRECTORY,
		loader: 'ts',
		sourcefile: 'sandbox-entry.ts',
	},
	bundle: true,
	format: 'esm',
	outfile: join(SANDBOX_DIRECTORY, 'levels.bundle.js'),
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

console.log(`\n  The Scheme levels → http://${host}:${port}/\n`);
console.log(
	'  Watching scm/levels/, the reader and spiralearn/scheming/ — save one and the page reloads.\n',
);
