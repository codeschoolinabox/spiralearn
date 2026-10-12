/**
 * The frontmatter check (scripts/README.md § Scope of each check): every
 * agent definition (every `.md` file under `.claude/agents/`, at any depth,
 * since a nested one loads) and every skill (`.claude/skills/<name>/SKILL.md`,
 * one folder deep) must hand the harness a frontmatter it reads the way YAML
 * does. Any other document is not judged. It reads the raw text — not the
 * fence-blanked lines — because a code fence inside a frontmatter is still
 * frontmatter to the harness.
 *
 * - **The fenced block** runs from a first line that is exactly `---` to the
 *   next line that is exactly `---`; the lines between are the block. The
 *   harness ends the frontmatter earlier, at the first `---` it meets anywhere,
 *   which is why a `---` inside the fenced block is a finding.
 * - A skill with no fenced block — no opening line, or one never closed — is
 *   one error. An agent definition with no fenced block is left to the roster
 *   (directly under `.claude/agents/`, malformed; below it, an error of its
 *   own).
 * - Each line of the block holding `---` anywhere — `description: a---b`
 *   included — is an error at that line: the harness drops every key after
 *   it, so a `tools:` or `model:` below would be lost, failing open. These are
 *   judged before the block is parsed, and whether or not it parses.
 * - The block is parsed with `parse(block, { logLevel: 'error' })` from the
 *   `yaml` package (2.8.3, pinned exact in devDependencies, the only import the
 *   implementation adds) — never `logLevel: 'silent'`, which swallows errors
 *   such as a duplicate key; at `'error'` it throws on every error and writes
 *   no warning. Any throw — a syntax error, a repeated key, an alias count past
 *   the package's default limit of 100 — is one error, "does not parse", its
 *   reason the first line of the thrown message; nothing more is judged in that
 *   document.
 * - A mapping at any depth of the parsed block holding the key `<<` is one
 *   error, however many places reach it: YAML readers disagree on whether it
 *   merges, so the harness may read keys the checker does not see. The walk
 *   keeps a set of the objects it has visited and skips one it has already
 *   visited, going on with the rest, because an alias makes the parsed value
 *   share an object between places, or contain itself (`a: &x` with `b: *x`
 *   under it) — so an alias inside its own anchor cannot loop, a `<<` beside
 *   the cyclic key is still found, and a `<<` reached through several aliases
 *   still gives the one error; a walk without the set would report a shared
 *   `<<` twice, or never end.
 * - A parsed block whose `name` is not a string is one error, and one whose
 *   `description` is not a string is another — a number, a list, `null` (the
 *   key with nothing after it) or no such key, or a block that is not a
 *   mapping at all. A folded value (the key, then indented lines) is a string.
 *
 * Every finding is an `error` with the check `frontmatter`, attributed to the
 * document; a `---` finding carries its line and every other one is
 * whole-document (`line: null`), its message naming the cause — `name` or
 * `description` named in its own. Documents keep their given order; within
 * one, the `---` findings come first in line order, then the parse, `<<`,
 * `name` and `description` findings, in that order.
 *
 * @typedef {import('./types.mjs').CorpusDocument} CorpusDocument
 * @typedef {import('./types.mjs').Finding} Finding
 */

import { parse } from 'yaml';

/**
 * @param {CorpusDocument[]} documents The corpus documents, raw.
 * @returns {Finding[]}
 */
export default function checkFrontmatter(documents) {
	return documents.filter(isJudged).flatMap(checkDocument);
}

const FENCE = '---';
const AGENTS_DIR = '.claude/agents/';
// One folder deep only: a SKILL.md nested deeper is not a skill the harness
// loads.
const SKILL_PATH = /^\.claude\/skills\/[^/]+\/SKILL\.md$/;
const MERGE_KEY = '<<';
// WHY 'error', never 'silent': 'silent' swallows errors such as a repeated
// key; at 'error' every error throws and no warning is written to stderr,
// where it would print the file's raw text unescaped.
const PARSE_OPTIONS = { logLevel: /** @type {const} */ ('error') };

/**
 * @param {CorpusDocument} document
 * @returns {boolean}
 */
function isJudged(document) {
	return isAgentDefinition(document.path) || isSkill(document.path);
}

/**
 * @param {string} path
 * @returns {boolean}
 */
function isAgentDefinition(path) {
	return path.startsWith(AGENTS_DIR) && path.endsWith('.md');
}

/**
 * @param {string} path
 * @returns {boolean}
 */
function isSkill(path) {
	return SKILL_PATH.test(path);
}

/**
 * @param {CorpusDocument} document An agent definition or a skill.
 * @returns {Finding[]}
 */
function checkDocument({ path, content }) {
	const block = readFencedBlock(content);
	if (block === null) {
		// An agent definition with no fenced block is the roster's finding.
		return isSkill(path) ? [missingFrontmatter(path)] : [];
	}

	const cutFindings = findCutLines(path, block);
	return [...cutFindings, ...judgeParsedBlock(path, block.join('\n'))];
}

/**
 * @param {string} content The raw file text.
 * @returns {string[] | null} The lines between a first line that is exactly
 *   `---` and the next line that is exactly `---`, or null when there is no
 *   such pair.
 */
function readFencedBlock(content) {
	const lines = content.split('\n');
	if (lines[0] !== FENCE) return null;
	const close = lines.indexOf(FENCE, 1);
	if (close === -1) return null;
	return lines.slice(1, close);
}

/**
 * The harness ends the frontmatter at the first `---` it meets anywhere, so
 * every block line holding one cuts the keys below it off.
 *
 * @param {string} path
 * @param {string[]} block
 * @returns {Finding[]} One finding per such line, in line order.
 */
function findCutLines(path, block) {
	/** @type {Finding[]} */
	const findings = [];
	for (const [index, text] of block.entries()) {
		// The block starts on the file's second line.
		if (text.includes(FENCE)) findings.push(cutFrontmatter(path, index + 2));
	}
	return findings;
}

/**
 * @param {string} path
 * @param {string} source The fenced block's lines, joined.
 * @returns {Finding[]} A parse finding alone, or the `<<`, `name` and
 *   `description` findings, in that order.
 */
function judgeParsedBlock(path, source) {
	const { parsed, reason } = parseBlock(source);
	if (reason !== null) return [doesNotParse(path, reason)];

	/** @type {Finding[]} */
	const findings = [];
	if (hasMergeKey(parsed)) findings.push(holdsMergeKey(path));
	// WHY `?.`: a block that parses to null has no keys; one that parses to
	// text, a number or a list has no own `name` or `description` either.
	if (typeof parsed?.name !== 'string') findings.push(notText(path, 'name'));
	if (typeof parsed?.description !== 'string') {
		findings.push(notText(path, 'description'));
	}
	return findings;
}

/**
 * @param {string} source
 * @returns {{ parsed: any, reason: string | null }} The parsed value — `any`
 *   because a YAML block may parse to any shape — or, when the parser
 *   throws, the first line of its message.
 */
function parseBlock(source) {
	try {
		return { parsed: parse(source, PARSE_OPTIONS), reason: null };
	} catch (error) {
		// Every throw the parser makes is an Error: a YAMLParseError, or the
		// ReferenceError of an alias count past its limit.
		const { message } = /** @type {Error} */ (error);
		return { parsed: null, reason: message.split('\n')[0] };
	}
}

/**
 * An alias makes the parsed value share an object between places, or contain
 * itself, so the walk keeps the objects it has visited and skips one met
 * again: it ends, and a `<<` reached from several places is found once.
 *
 * @param {unknown} parsed
 * @returns {boolean} Whether a mapping at any depth holds the key `<<`.
 */
function hasMergeKey(parsed) {
	const visited = new Set();
	const pending = [parsed];
	while (pending.length > 0) {
		const value = pending.pop();
		if (typeof value !== 'object' || value === null) continue;
		if (visited.has(value)) continue;
		visited.add(value);
		if (holdsMergeKeyItself(value)) return true;
		for (const child of childrenOf(value)) pending.push(child);
	}
	return false;
}

/**
 * The parser resolves `!!omap` to a Map, so a Map is a mapping too; a list
 * or a Set never holds the key.
 *
 * @param {object} value
 * @returns {boolean}
 */
function holdsMergeKeyItself(value) {
	if (value instanceof Map) return value.has(MERGE_KEY);
	return Object.hasOwn(value, MERGE_KEY);
}

/**
 * The parser resolves `!!omap` to a Map, whose keys may be mappings, and
 * `!!set` to a Set; their entries are not own properties, so
 * `Object.values` would never reach them.
 *
 * @param {object} value
 * @returns {unknown[]}
 */
function childrenOf(value) {
	if (value instanceof Map) return [...value.keys(), ...value.values()];
	if (value instanceof Set) return [...value];
	return Object.values(value);
}

/**
 * @param {string} path
 * @returns {Finding}
 */
function missingFrontmatter(path) {
	return finding(
		path,
		null,
		'skill has no frontmatter — expected a first line that is exactly --- and a later line that is exactly --- closing it',
	);
}

/**
 * @param {string} path
 * @param {number} line
 * @returns {Finding}
 */
function cutFrontmatter(path, line) {
	return finding(
		path,
		line,
		'--- inside the frontmatter — the harness ends the frontmatter at this line and drops every key below it',
	);
}

/**
 * @param {string} path
 * @param {string} reason
 * @returns {Finding}
 */
function doesNotParse(path, reason) {
	return finding(path, null, `frontmatter does not parse as YAML — ${reason}`);
}

/**
 * @param {string} path
 * @returns {Finding}
 */
function holdsMergeKey(path) {
	return finding(
		path,
		null,
		'frontmatter holds a << merge key — YAML readers disagree on whether it merges, so the harness may read keys this check does not see',
	);
}

/**
 * @param {string} path
 * @param {'name' | 'description'} key
 * @returns {Finding}
 */
function notText(path, key) {
	return finding(
		path,
		null,
		`frontmatter ${key} is not text — expected a string value for ${key}:`,
	);
}

/**
 * @param {string} path
 * @param {number | null} line
 * @param {string} message
 * @returns {Finding}
 */
function finding(path, line, message) {
	return { path, line, check: 'frontmatter', severity: 'error', message };
}
