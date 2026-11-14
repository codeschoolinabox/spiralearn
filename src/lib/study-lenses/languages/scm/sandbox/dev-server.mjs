/**
 * @file Dev server for the Scheme sandbox: bundles the real reader, skimmer,
 * expander and embodiment module, embeds the corpus, serves the page, and
 * reloads the browser on every save.
 *
 * The page runs the ACTUAL compiled modules, never a re-implementation.
 * That is the whole point of bundling rather than hand-porting: a second copy of
 * the scanner would drift from the first, and drift between two statements of
 * the same thing is a defect that recurs.
 *
 * Run it with `node src/lib/study-lenses/languages/scm/sandbox/dev-server.mjs`
 * from the repo root, then open the URL it prints. Edit any file the bundle
 * imports and the browser reloads with the new behaviour. The corpus is read
 * once, at start-up: a program added to or moved in `spiralearn/scheming/`
 * appears after a restart.
 */

import { globSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

import * as esbuild from 'esbuild';

const SANDBOX_DIRECTORY = dirname(fileURLToPath(import.meta.url));
const READING_DIRECTORY = join(SANDBOX_DIRECTORY, '..', 'lib', 'reading');
const REPOSITORY_ROOT = join(SANDBOX_DIRECTORY, ...Array(6).fill('..'));
const CORPUS_DIRECTORY = join(REPOSITORY_ROOT, 'spiralearn', 'scheming');
const PORT = 5179;

// Globbed, never named: a program may move from one level directory to
// another, and the bench follows it on the next start.
const corpus = globSync('*/*.scm', { cwd: CORPUS_DIRECTORY })
	.toSorted()
	.map((path) => ({
		path,
		text: readFileSync(join(CORPUS_DIRECTORY, path), 'utf8'),
	}));

const ENTRY = [
	"export { default as build } from './build.js';",
	"export { default as read } from './read.js';",
	"export { default as scan } from '../lib/lexing/scan.js';",
	"export { default as skim } from '../skimming/skim.js';",
	"export { default as expand } from '../expanding/expand.js';",
	"export { default as schemeModule } from '../../embodiments/scm/index.js';",
	"export { default as ABBREVIATION_NAMES } from '../shapes/abbreviation-names.js';",
	`export const corpus = ${JSON.stringify(corpus)};`,
].join('\n');

const context = await esbuild.context({
	stdin: {
		contents: ENTRY,
		resolveDir: READING_DIRECTORY,
		loader: 'ts',
		sourcefile: 'sandbox-entry.ts',
	},
	bundle: true,
	format: 'esm',
	outfile: join(SANDBOX_DIRECTORY, 'reader.bundle.js'),
	// Never written to disk. esbuild's serve overlays build output onto
	// `servedir` from memory, so the bundle is addressable at the path above
	// without a generated file existing in the tree — which keeps a machine
	// output out of git, out of eslint's way, and out of a reader's path when
	// they go looking for the module's real source.
	write: false,
	logLevel: 'info',
});

await context.watch();

const { host, port } = await context.serve({
	servedir: SANDBOX_DIRECTORY,
	port: PORT,
});

const shown = host === '0.0.0.0' ? 'localhost' : host;

console.log(`\n  The Scheme bench → http://${shown}:${port}/\n`);
console.log(
	`  ${corpus.length} corpus programs from ${relative(REPOSITORY_ROOT, CORPUS_DIRECTORY)}/ — restart to pick up a new one.`,
);
console.log('  Watching every bundled file — save one and the page reloads.\n');
