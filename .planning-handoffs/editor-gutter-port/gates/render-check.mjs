// A · render-check <doc.md> <row-id-prefix>
//
// Asserts on RENDERED OUTPUT, not on line shape. Run from the repository root.
// This is the instrument `_TEMPLATE.md § The structural-integrity check` licenses
// for a third burial mechanism: "an argument for asserting on rendered output
// rather than for a fourth arm".
//
// Exit 1 on any FAIL. Always prints a RENDER-CENSUS line. NO OUTPUT AT ALL means
// the check itself died -- that is the only silence, and it is never clean.
import { readFileSync } from 'node:fs';

const [L, PFX] = process.argv.slice(2);
if (!L) {
	console.log('FAIL RENDER-NO-DOC: pass a document path');
	process.exit(1);
}
if (!PFX) {
	console.log('FAIL RENDER-NO-PREFIX: pass the row-id prefix');
	process.exit(1);
}

// The three parser packages are TRANSITIVE deps of this repo, not direct ones.
// A silently-unavailable parser is the "reports success over nothing" class, so
// this refuses rather than skipping.
let unified, remarkParse, remarkGfm;
try {
	// Resolved from the CURRENT WORKING DIRECTORY, not from this file's location:
	// the check must run identically whether it sits in the campaign directory or
	// in a scratchpad, and a bare `import` resolves against the importer's path.
	const { createRequire } = await import('node:module');
	const { pathToFileURL } = await import('node:url');
	const req = createRequire(`${process.cwd()}/`);
	const load = async (m) => await import(pathToFileURL(req.resolve(m)).href);
	({ unified } = await load('unified'));
	remarkParse = (await load('remark-parse')).default;
	remarkGfm = (await load('remark-gfm')).default;
} catch {
	console.log(
		'FAIL RENDER-NO-PARSER: unified/remark-parse/remark-gfm do not resolve -- they are TRANSITIVE deps here, not direct ones',
	);
	process.exit(1);
}

const src = readFileSync(L, 'utf8');
const tree = unified().use(remarkParse).use(remarkGfm).parse(src);

const txt = (n) =>
	n.type === 'text' || n.type === 'inlineCode'
		? n.value
		: (n.children || []).map(txt).join('');

const idRe = new RegExp(`^${PFX}-\\d{3}$`);
const anyRe = new RegExp(`${PFX}-\\d{3}`, 'g');

// Section-scoped: a row's home is the heading it renders under. This is what
// makes the C4 promotion legal -- a promoted id is legitimately a first cell in
// two tables -- and it is why the check cannot match its own explanatory prose:
// a cross-reference creates no table row.
const sec = {};
const cellCounts = [];
let cur = '(preamble)';
for (const c of tree.children) {
	if (c.type === 'heading') cur = txt(c).trim();
	if (c.type !== 'table') continue;
	for (const r of c.children.slice(1)) {
		const first = txt(r.children[0] || {}).trim();
		if (!idRe.test(first)) continue;
		(sec[cur] = sec[cur] || []).push(first);
		if (cur === 'Rows') cellCounts.push([first, r.children.length]);
	}
}

const rows = sec['Rows'] || [];
const c4key = Object.keys(sec).find((k) => k.startsWith('C4 seed')) || '';
const c4 = sec[c4key] || [];
const all = [...new Set(src.match(anyRe) || [])].sort();

let bad = 0;
const fail = (m) => {
	console.log(m);
	bad = 1;
};

if (!('Rows' in sec)) fail('FAIL RENDER-NO-ROWS-TABLE: no rendered table row under `## Rows`');

const homed = new Set([...rows, ...c4]);
const unhomed = all.filter((i) => !homed.has(i));
if (unhomed.length)
	fail(
		`FAIL RENDER-UNHOMED-ROWS: ${unhomed.length} id(s) are NOT the first cell of any rendered table row: ${unhomed.join(',')}`,
	);

for (const [name, list] of [
	['Rows', rows],
	['C4 seed', c4],
]) {
	const dup = [...new Set(list.filter((v, i) => list.indexOf(v) !== i))];
	if (dup.length)
		fail(`FAIL RENDER-DUPLICATE-ROW: ${name} defines ${dup.join(',')} twice`);
}

const flat = src.replace(/\s+/g, ' ');
const promoted = rows.filter((i) => c4.includes(i));
for (const id of promoted) {
	if (!new RegExp(`\\|\\s*${id}\\s*\\|[^|]*→ promoted to ## Rows`).test(flat))
		fail(
			`FAIL RENDER-PROMOTION-STUB: ${id} is in both tables but its C4 stub does not read "→ promoted to ## Rows"`,
		);
}

for (const [id, n] of cellCounts)
	if (n !== 7) fail(`FAIL RENDER-RAGGED-ROW: ${id} renders ${n} cells, expected 7`);

if (rows.length === 0)
	fail(
		`FAIL RENDER-ZERO-ROWS: no rendered \`${PFX}-NNN\` rows under ## Rows -- wrong prefix, or the table is broken`,
	);

console.log(
	`RENDER-CENSUS ids=${all.length} rows-table=${rows.length} c4-table=${c4.length} promoted=${promoted.length} unhomed=${unhomed.length}`,
);
process.exit(bad);
