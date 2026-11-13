/**
 * @file Dev server for the reading sandbox: bundles the real reader, serves
 * the page, and reloads the browser on every save.
 *
 * The page runs the ACTUAL compiled `lib/reading/` module, never a
 * re-implementation.
 * That is the whole point of bundling rather than hand-porting: a second copy of
 * the scanner would drift from the first, and drift between two statements of
 * the same thing is a defect that recurs.
 *
 * Run it with `node src/lib/study-lenses/languages/scm/sandbox/dev-server.mjs`
 * from the repo root, then open the URL it prints. Edit any file the bundle
 * imports — `scan.ts`, `build.ts` or `read.ts` — and the browser reloads with
 * the new behaviour.
 */

import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import * as esbuild from 'esbuild';

const SANDBOX_DIRECTORY = dirname(fileURLToPath(import.meta.url));
const READING_DIRECTORY = join(SANDBOX_DIRECTORY, '..', 'lib', 'reading');
const PORT = 5179;

const ENTRY = [
	"export { default as build } from './build.js';",
	"export { default as read } from './read.js';",
	"export { default as scan } from '../lib/lexing/scan.js';",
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

console.log(`\n  The reading machine → http://${shown}:${port}/\n`);
console.log(
	'  Watching scan.ts, build.ts and read.ts — save one and the page reloads.\n',
);
