/**
 * @file Dev server for the proto bench — globs the protos, bundles them with
 * the real `skim`, serves the page, reloads the browser on save.
 *
 * Modelled on `…/study-lenses/lib/scheming/sandbox/dev-server.mjs`: an esbuild
 * context with `write: false`, so the bundle is addressable at `/bundle.js`
 * without a machine output ever landing in the tree.
 *
 * The entry module is GENERATED from a directory glob, so adding a proto is
 * `mkdir protos/<id> && $EDITOR index.tsx` — there is no registry to edit.
 * Adding a NEW directory needs a server restart; editing an existing proto is
 * picked up live.
 *
 * Run: npm start   (from 0-lensing-for-me/)
 */

import { readdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import * as esbuild from 'esbuild';

const HARNESS = dirname(fileURLToPath(import.meta.url));
const PROTOS = join(HARNESS, '..', 'protos');
const VIEWS = join(HARNESS, 'views');
const PORT = 5180;

const globModules = (root) =>
	existsSync(root)
		? readdirSync(root, { withFileTypes: true })
				.filter((entry) => entry.isDirectory())
				.map((entry) => entry.name)
				.filter((id) => existsSync(join(root, id, 'index.tsx')))
				.sort()
		: [];

const protoIds = globModules(PROTOS);
const viewIds = globModules(VIEWS);

const ENTRY = [
	"import { mount } from './app.js';",
	...protoIds.map((id, index) => `import proto${index} from '../protos/${id}/index.js';`),
	...viewIds.map((id, index) => `import view${index} from './views/${id}/index.js';`),
	`mount(`,
	`  [${protoIds.map((_, index) => `proto${index}`).join(', ')}],`,
	`  [${viewIds.map((_, index) => `view${index}`).join(', ')}],`,
	`);`,
].join('\n');

const context = await esbuild.context({
	stdin: {
		contents: ENTRY,
		resolveDir: HARNESS,
		loader: 'tsx',
		sourcefile: 'bench-entry.tsx',
	},
	bundle: true,
	format: 'esm',
	jsx: 'automatic',
	sourcemap: 'inline',
	target: 'es2022',
	outfile: join(HARNESS, 'bundle.js'),
	write: false,
	logLevel: 'info',
});

await context.watch();

const { host, port } = await context.serve({ servedir: HARNESS, port: PORT });
const shown = host === '0.0.0.0' ? 'localhost' : host;

console.log(`\n  proto bench → http://${shown}:${port}/\n`);
if (protoIds.length === 0) {
	console.log('  no protos yet. mkdir protos/<id>/ and write index.tsx\n');
} else {
	console.log(`  ${protoIds.length} proto(s): ${protoIds.join(', ')}`);
	console.log(`  ${viewIds.length} view(s):  ${viewIds.join(', ')}`);
	console.log('  editing one reloads the page; adding a new one needs a restart.\n');
}
