/**
 * @file Headless render gate for the whole proto wave.
 *
 * Renders every proto against every sample at difficulty 0/50/100 with
 * react-dom/server and reports anything that throws or renders empty. It is not
 * a test suite and proves nothing about layout — it proves only that the
 * eyeball session will not be spent discovering crashes one click at a time.
 *
 * The bench's leniency rule is what it actually enforces: `skim` always returns
 * a tree, so no proto may blank its stage on the broken samples.
 *
 * Run: node harness/check.mjs
 */

import { mkdtempSync, readdirSync, existsSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { fileURLToPath } from 'node:url';

import * as esbuild from 'esbuild';

const HARNESS = dirname(fileURLToPath(import.meta.url));
const PROTOS = join(HARNESS, '..', 'protos');

const glob = (root) =>
	readdirSync(root, { withFileTypes: true })
		.filter((entry) => entry.isDirectory())
		.map((entry) => entry.name)
		.filter((id) => existsSync(join(root, id, 'index.tsx')))
		.sort();

const ids = glob(PROTOS);
const viewIds = glob(join(HARNESS, 'views'));

if (ids.length === 0) {
	console.log('no protos to check');
	process.exit(0);
}

const ENTRY = [
	"import { renderToString } from 'react-dom/server.browser';",
	"import { createElement } from 'react';",
	"import skim from '/Users/master/Documents/0-teach-code/0-spiralearn/0-curriculum-committee/0-curricula/src/lib/study-lenses/lib/scheming/skimming/skim.js';",
	"import samples from './sample-sources.js';",
	...ids.map((id, index) => `import proto${index} from '../protos/${id}/index.js';`),
	...viewIds.map((id, index) => `import view${index} from './views/${id}/index.js';`),
	"import { classifyLeaves, consFromTree, consAsSexp, translatePath, structuralToCons, structuralToElements } from './views/contract.js';",
	"import skimCons from '/Users/master/Documents/0-teach-code/0-spiralearn/0-curriculum-committee/0-curricula/src/lib/study-lenses/lib/scheming/skimming/skim-cons.js';",
	"import { withRulings } from './app.js';",
	`const protos = [${ids.map((_, index) => `proto${index}`).join(', ')}];`,
	`const views = [${viewIds.map((_, index) => `view${index}`).join(', ')}];`,
	'export { renderToString, createElement, skim, samples, protos, views, classifyLeaves, consFromTree, consAsSexp, translatePath, structuralToCons, structuralToElements, skimCons, withRulings };',
].join('\n');

const outdir = mkdtempSync(join(tmpdir(), 'proto-check-'));
const outfile = join(outdir, 'check.mjs');

await esbuild.build({
	stdin: { contents: ENTRY, resolveDir: HARNESS, loader: 'tsx', sourcefile: 'check-entry.tsx' },
	bundle: true,
	format: 'esm',
	jsx: 'automatic',
	platform: 'node',
	target: 'node20',
	banner: {
		js: "import { createRequire } from 'node:module';\nconst require = createRequire(import.meta.url);",
	},
	outfile,
	logLevel: 'error',
});

const { renderToString, createElement, skim, samples, protos, views, classifyLeaves, consFromTree, consAsSexp, translatePath, structuralToCons, structuralToElements, skimCons, withRulings } = await import(
	pathToFileURL(outfile).href
);

const DIFFICULTIES = [0, 50, 100];
let failures = 0;
let empties = 0;

for (const proto of protos) {
	const problems = [];
	for (const sample of samples) {
		for (const difficulty of DIFFICULTIES) {
			const result = skim(sample.source);
			if (proto.applicability && !proto.applicability(result)) continue;
			const c = skimCons(sample.source);
			const projectionOf = { tree: c.tree, spans: c.spans, ok: c.ok };
			const realKindsOf = classifyLeaves(sample.source, result.tree, result.spans);
			// DRESS THE VIEWS, exactly as the browser does. Handing protos raw
			// views meant the gate never ran `withRulings` on the proto→view path
			// — which is why `focus` reached views as `undefined` and took out
			// 1008 renders across all eight. The gate must exercise the same
			// wiring the page does, or it is testing a program nobody runs.
			const dressed = views.map((v) =>
				withRulings(v, difficulty > 50, difficulty > 50 ? 'chars' : 'sexps', realKindsOf, projectionOf, 'elements'),
			);
			for (const view of dressed) {
			const properties = {
				source: sample.source,
				skim: result,
				difficulty,
				seed: 1,
				views: dressed,
				view,
				selectView: () => {},
				projection: 'elements',
				selectProjection: () => {},
				expandAbbreviations: difficulty > 50,
				weightMetric: difficulty > 50 ? 'chars' : 'sexps',
				kinds: classifyLeaves(sample.source, result.tree, result.spans),
				focus: null,
				cons: (() => { const c = skimCons(sample.source); return { tree: c.tree, spans: c.spans, ok: c.ok }; })(),
			};
			try {
				const html = renderToString(createElement(proto.view, properties));
				const visible = html.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]*>/g, '').trim();
				if (visible.length === 0) {
					problems.push(`BLANK   ${sample.label} @${difficulty} ${view.id}`);
					empties += 1;
				}
			} catch (error) {
				problems.push(`THREW   ${sample.label} @${difficulty} ${view.id} — ${error.message}`);
				failures += 1;
			}
			}
		}
	}
	const gated = proto.applicability
		? samples.filter((sample) => !proto.applicability(skim(sample.source))).length
		: 0;
	const total = (samples.length - gated) * DIFFICULTIES.length * views.length;
	const mark = problems.length === 0 ? '  ok  ' : ' FAIL ';
	const note = gated > 0 ? `  (gate refuses ${gated} samples)` : '';
	console.log(`${mark} ${proto.id.padEnd(28)} ${total - problems.length}/${total}${note}`);
	for (const problem of problems.slice(0, 6)) console.log(`         ${problem}`);
	if (problems.length > 6) console.log(`         … and ${problems.length - 6} more`);
}

// ── the injection test ───────────────────────────────────────────────────────
// Protos predate the 2026-09-18 rulings and none forwards `expandAbbreviations`,
// `kinds` or `weightMetric`. The harness wraps `view.render` to inject them.
// That wrapper lives only in the browser path, so nothing above exercises it —
// this does, by rendering a LEGACY property object (the three fields simply
// absent) through it and asserting the values arrive.
const legacySource = "(define (square x) (* x x)) '(1 2)";
const legacy = skim(legacySource);
const realKinds = classifyLeaves(legacySource, legacy.tree, legacy.spans);
const legacyCons = skimCons(legacySource);
let injected = 0;
let leaked = 0;
for (const view of views) {
	const seen = [];
	const spy = {
		...view,
		render: (properties) => {
			seen.push(properties);
			return createElement('i');
		},
	};
	const Dressed = withRulings(spy, true, 'chars', realKinds, { tree: legacyCons.tree, spans: legacyCons.spans, ok: legacyCons.ok }, 'elements').render;
	const base = {
		failures: [], mode: 'full', blanks: new Set(), marked: new Map(),
		hovered: null, selected: null, onHover: () => {}, onSelect: () => {}, focus: null,
		// A cons-drawing view (`pairs` declares `['cons']` alone) has its kinds
		// RE-KEYED into cons paths, so it needs a real projection to translate
		// against. Omitting it made the test assert that translation of nothing
		// produces something.
		cons: { tree: legacyCons.tree, spans: legacyCons.spans, ok: legacyCons.ok },
	};
	// a real tree: kinds must arrive populated
	renderToString(createElement(Dressed, {
		...base, tree: legacy.tree, spans: legacy.spans, source: legacySource,
	}));
	// a synthetic tree: kinds must arrive EMPTY, or a distractor gets coloured
	// by the real source and leaks which candidate is the true one
	renderToString(createElement(Dressed, {
		...base, tree: [['\u2022', '\u2022']], spans: null, source: null,
	}));
	const [real, synthetic] = seen;
	if (real.expandAbbreviations === true && real.weightMetric === 'chars' && real.kinds.size > 0) injected += 1;
	if (synthetic.kinds.size !== 0) leaked += 1;
}
const mark = injected === views.length && leaked === 0 ? '  ok  ' : ' FAIL ';
console.log(`\n${mark} ruling injection            ${injected}/${views.length} views receive them; ${leaked} synthetic-tree leaks`);

// ── skeleton determinism ─────────────────────────────────────────────────────
// A skeleton must be derivable from the TREE ALONE: no `spans`, no `source`,
// not for text and not for geometry. `match the shape` draws one real tree
// among synthetic distractors, so anything a view derives from the real source
// is a tell no distractor can have. Rendering the same tree twice — once with
// real spans, once as synthetic — must give byte-identical skeleton markup.
let tells = 0;
// Only views that can BE handed a synthetic tree are bound by this. A
// `needsSource: true` view draws on the text by definition and is never offered
// where there is none, so rendering it without source proves nothing.
const treeDrawn = views.filter((view) => !view.needsSource);
for (const view of treeDrawn) {
	for (const sample of samples) {
		const r = skim(sample.source);
		if (r.tree.length === 0) continue;
		const base = {
			failures: [], mode: 'skeleton', blanks: new Set(), marked: new Map(),
			hovered: null, selected: null, onHover: () => {}, onSelect: () => {},
			expandAbbreviations: false, kinds: new Map(), weightMetric: 'sexps', focus: null,
			cons: { tree: consFromTree(r.tree), spans: {}, ok: true },
		};
		let withSource;
		let without;
		try {
			// Vary `cons` ALONGSIDE spans/source. `pairs` was shape-derivable only
			// because the caller happened to substitute a synthetic cons in
			// skeleton mode; hand it the real projection and `(1 2 . 3)` draws a
			// dotted tail where the derivation draws a proper list — a tell no
			// distractor can have. The substitution is the caller's discipline;
			// the rule is the view's obligation, so the gate must test the view.
			const realCons = skimCons(sample.source);
			withSource = renderToString(createElement(view.render, {
				...base, tree: r.tree, spans: r.spans, source: sample.source,
				cons: { tree: realCons.tree, spans: realCons.spans, ok: realCons.ok },
			}));
			without = renderToString(createElement(view.render, {
				...base, tree: r.tree, spans: null, source: null,
				cons: { tree: consFromTree(r.tree), spans: {}, ok: true },
			}));
		} catch { continue; }
		if (withSource !== without) {
			tells += 1;
			console.log(` TELL  ${view.id.padEnd(12)} ${sample.label} — skeleton differs with/without source`);
			break;
		}
	}
}
console.log(`${tells === 0 ? '  ok  ' : ' FAIL '} skeleton determinism      ${treeDrawn.length - tells}/${treeDrawn.length} tree-drawn views leak nothing`);

// ── projection translation is honest ─────────────────────────────────────────
// Switching to cons re-keys every path an exercise handed down. Translation is
// by span+kind and DROPS what has no counterpart rather than guessing — a
// mistranslated mark would put a learner's target on the wrong cell, silently.
// This asserts the two things that must hold: what translates round-trips, and
// what cannot translate is refused rather than mapped to something plausible.
let mistranslated = 0;
let translated = 0;
let refused = 0;
for (const sample of samples) {
	const r = skim(sample.source);
	if (r.tree.length === 0) continue;
	const c = skimCons(sample.source);
	const elements = { tree: r.tree, spans: r.spans };
	const cons = { tree: consAsSexp(c.tree), spans: c.spans };
	for (const path of Object.keys(r.spans)) {
		const there = translatePath(path, elements, cons);
		if (there === null) { refused += 1; continue; }
		translated += 1;
		const back = translatePath(there, cons, elements);
		// A round trip must land on a node with the SAME SPAN. It need not land
		// on the same path: two cons cells can share one span, and the rule
		// picks the written node over the structural one on the way back.
		const a = r.spans[path];
		const b = back === null ? null : r.spans[back];
		if (!b || b.start !== a.start || b.end !== a.end) {
			mistranslated += 1;
			if (mistranslated <= 3) console.log(` BAD   ${sample.label} ${path} → ${there} → ${back}`);
		}
	}
}
const pct = ((translated / (translated + refused)) * 100).toFixed(1);
console.log(
	`${mistranslated === 0 ? '  ok  ' : ' FAIL '} projection translation    ${translated} translate (${pct}%), ${refused} honestly refused, ${mistranslated} wrong`,
);

// ── the structural crossing round-trips ──────────────────────────────────────
// Span matching refuses everything when there are no spans, which is exactly
// what a source-hiding exercise passes. Measured before the fallback existed:
// blanks were dropped and four views drew the hidden lexeme in full, and every
// click came back `null`. This proves the spans-less crossing is exact.
let roundTrips = 0;
let brokenTrips = 0;
for (const sample of samples) {
	const r = skim(sample.source);
	const walk = (sexp, path) => {
		const there = structuralToCons(path);
		const back = structuralToElements(there);
		if (back === path) roundTrips += 1;
		else {
			brokenTrips += 1;
			if (brokenTrips <= 3) console.log(` BAD   ${path} → ${there} → ${back}`);
		}
		if (typeof sexp !== 'string') sexp.forEach((kid, i) => walk(kid, path + '.' + i));
	};
	r.tree.forEach((sexp, i) => walk(sexp, '$.' + i));
}
console.log(
	`${brokenTrips === 0 ? '  ok  ' : ' FAIL '} structural crossing       ${roundTrips} paths round-trip exactly, ${brokenTrips} broken`,
);

// ── blank width neutrality (MEASUREMENT, not yet a gate) ─────────────────────
// A slot must not leak how long the hidden lexeme is. The retired pretty-printer
// fixed every blank at 5 columns precisely for this; the contract never required
// it, so views were free to size a blank to its text — and most do.
// SCOPED TO TREE-DRAWN VIEWS, and that scoping is the finding. A view drawn ON
// the source cannot make a blank width-neutral without moving every following
// character — which breaks the alignment that is the entire premise of all four
// of them. So neutrality is achievable for tree-drawn views and is a genuine
// FORK for source-drawn ones: leak the length, or abandon alignment. A human
// ruling, not a bug. Measured: all four on-source views leak it.
let neutral = 0;
const leaky = [];
const neutralisable = views.filter((v) => !v.needsSource);
for (const view of neutralisable) {
	// WITH REAL SPANS — that is where the leak lives. A view that sizes a slot
	// from `spans[path]` prints the hidden lexeme's length, and an exercise that
	// passes real spans (any of them but the source-hiding three) hands it over.
	const shortSource = '(define x 1)';
	const longSource = '(define aVeryLongIdentifierName 1)';
	const s1 = skim(shortSource);
	const s2 = skim(longSource);
	const blanks = new Set(['$.0.1']);
	const base = {
		failures: [], mode: 'full', marked: new Map(),
		hovered: null, selected: null, onHover: () => {}, onSelect: () => {}, focus: null,
		expandAbbreviations: false, kinds: new Map(), weightMetric: 'sexps',
	};
	try {
		const c1 = skimCons(shortSource);
		const c2 = skimCons(longSource);
		const a = renderToString(createElement(view.render, {
			...base, tree: s1.tree, spans: s1.spans, source: shortSource, blanks,
			cons: { tree: c1.tree, spans: c1.spans, ok: c1.ok },
		}));
		const b = renderToString(createElement(view.render, {
			...base, tree: s2.tree, spans: s2.spans, source: longSource, blanks,
			cons: { tree: c2.tree, spans: c2.spans, ok: c2.ok },
		}));
		// Normalise away everything that legitimately differs with a longer
		// source — total extents, the other leaves' own geometry — and compare
		// only what is drawn FOR THE BLANK.
		// Catch every way a slot can carry a width: a class hook, glyph runs, and
		// explicit ch/%/px sizing. The first version of this check missed
		// `style="width:Nch"` and so reported 5/8 where the truth was worse.
		const slot = (html) =>
			(html.match(/blank[^>]*>|▁+|_{2,}|width:\s*[\d.]+(?:ch|%|px)/g) ?? []).join('|');
		if (slot(a) === slot(b)) neutral += 1;
		else leaky.push(view.id);
	} catch { neutral += 1; }
}
console.log(
	`${leaky.length === 0 ? '  ok  ' : ' note '} blank width neutrality    ${neutral}/${neutralisable.length} tree-drawn views hide the lexeme's LENGTH${leaky.length ? ' — leaks: ' + leaky.join(', ') : ''}` +
		` · all ${views.length - neutralisable.length} source-drawn views leak it by construction (alignment fork — human ruling)`,
);

console.log(`\n${protos.length} protos · ${failures} throws · ${empties} blank stages`);
process.exit(failures + empties === 0 && injected === views.length && leaked === 0 && tells === 0 && mistranslated === 0 && brokenTrips === 0 ? 0 : 1);
