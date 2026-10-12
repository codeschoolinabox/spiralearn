/**
 * The trigger's Judge phase (scripts/DOCS.md § Security trigger): what a
 * commit changes becomes the trigger result — every reason the change fires
 * the commit's security pass, and every governance document it touches.
 * Pure; it judges shape against the lists, never whether a line is harmful.
 * The lists — the trigger paths and how an entry matches, the agent and skill
 * grant-or-load keys, the governance documents, and the SINK, BUILD and HINT
 * patterns — are scripts/README.md § Security trigger › The lists, read from
 * there, not restated here.
 *
 * Every path comparison — a trigger path, a governance document, an agent
 * definition or skill, the `src/` and `spiralearn/` scopes and the `.mdx`
 * ending — folds ASCII case first: a case-insensitive file system checks out
 * `SCRIPTS/x.mjs` where `scripts/x.mjs` would be.
 *
 * Reasons, one `TriggerReason` each, `line` `null` unless a kind below gives
 * one:
 * - `path` — a changed file (added, modified or deleted) under a trigger path;
 *   one per file, its detail the first entry it matches, in the list's order,
 *   as a glob in the list's own case, never the file's own path (`scripts/**`,
 *   `.claude/commands/**` for any file under `.claude/commands/`,
 *   `.claude/workflows/**` for any file under `.claude/workflows/`,
 *   `.claude/settings*.json`, `package.json`, and `**\/<name>` for an entry
 *   matched at any depth).
 * - `binary` — a changed file git renders binary, whatever its status; detail
 *   `rendered binary`.
 * - `symlink` — a changed file whose `newMode` is `120000`; detail
 *   `symlink to <target>`, the target its first added line's text, cut as a
 *   line's detail is, or `symlink` when it has none (a type change git counts
 *   binary has none).
 * - `submodule` — a changed file whose `newMode` is `160000`; detail
 *   `submodule at <object name>`, the commit it records (`newObject`).
 * - `agent-or-skill-added` — an added agent definition (any `.md` under
 *   `.claude/agents/`, at any depth) or skill (`.claude/skills/<name>/SKILL.md`);
 *   detail `agent definition added` or `skill added`.
 * - `frontmatter` — a modified agent definition or skill, judged from its
 *   frontmatter sides. A side's fenced block runs from a first line that is
 *   exactly `---` to the next line that is exactly `---`, lines split on
 *   `\n`; the harness ends the frontmatter earlier, at the first `---`
 *   anywhere, so a `---` inside the fenced block hides every key after it.
 *   Checked in this order, the first that holds giving the file's one reason
 *   and no key being compared:
 *   1. either side's fenced block holds `---` anywhere on a line — detail
 *      `--- between the frontmatter fences`;
 *   2. either side has no fenced block, or its block makes
 *      `parse(block, { logLevel: 'error' })` (`yaml` 2.8.3; the package's alias
 *      limit) throw — a duplicate key included — or parses to anything but a
 *      mapping — detail `frontmatter does not parse`;
 *   3. either side's parsed frontmatter holds a `<<` key, at any depth —
 *      parsers disagree on whether it merges — detail
 *      `merge key in the frontmatter`. The walk never follows a node twice:
 *      it keeps a set of the nodes it has visited (or walks the document
 *      `parseDocument` builds with `visit`, which does not follow aliases)
 *      and skips a node it has already visited, going on with the rest, so
 *      an alias inside its own anchor (`a: &x` holding `b: *x`, which parses
 *      to a cyclic value) cannot loop, a `<<` beside the cyclic key is still
 *      found, and a `<<` reached through several aliases still gives the one
 *      reason.
 *   Otherwise one reason per grant-or-load key of its kind whose parsed
 *   values differ (compared structurally; a key present on one side only
 *   differs; a pair of nodes, one from each side, met again on the current
 *   comparison path counts as equal — so two values cyclic in the same shape
 *   are equal and the comparison ends — while a node reached again in
 *   another pair, as through a shared alias, is compared again), in the
 *   list's key order, detail the key. Any other key — `name`,
 *   `description` — never fires.
 * - `sink` — an added line of a file under `src/` that SINK matches; `line`
 *   its number, detail its text.
 * - `build` — an added line of an `.mdx` file under `spiralearn/`, at any
 *   depth, that SINK or BUILD matches; `line` its number, detail its text.
 * - `coverage-directive` — an added line of a file under `src/` that HINT
 *   matches; `line` its number, detail its text, then ` — judged as checklist
 *   4's v8 ignore pair item`.
 * A line's text in a detail is cut to its first 200 characters (code points),
 * then `…`, when it is longer. A pattern is matched as a regular expression
 * with the `s` flag against the added line's whole text — its `+` marker
 * already gone, so SINK's `^` matches at the text's start where grep's
 * matched after the marker, and `.` matches any character of the line, as
 * grep's does.
 *
 * Order: files in listing order; within a file, `path`, `binary`, `symlink`,
 * `submodule`, `agent-or-skill-added`, `frontmatter`, then its added lines in line order,
 * each line's `sink` before its `coverage-directive`.
 *
 * Governance documents: every changed path — added, modified or deleted —
 * that the lists name a governance document (every path inside a `.claude/`
 * folder among them — the root's or a nested one, `docs/.claude/rules/x.md` —
 * at any depth, a trigger path there included: `.claude/workflows/x.mjs` is a
 * `path` reason and a governance document both), in listing order, whether or
 * not a reason fires. A nested `.claude/` folder matches no trigger path and
 * no agent or skill reason: those match the root's alone.
 *
 * Imports `yaml` (pinned in package.json).
 *
 * @typedef {import('./types.mjs').Change} Change
 * @typedef {import('./types.mjs').TriggerResult} TriggerResult
 * @typedef {import('./types.mjs').TriggerReason} TriggerReason
 * @typedef {import('./types.mjs').ReasonKind} ReasonKind
 * @typedef {import('./types.mjs').DiffFile} DiffFile
 * @typedef {import('./types.mjs').AddedLine} AddedLine
 * @typedef {import('./types.mjs').FrontmatterSides} FrontmatterSides
 */

import { isDeepStrictEqual } from 'node:util';

import { parse } from 'yaml';

/**
 * @param {Change} change
 * @returns {TriggerResult}
 * @throws {Error} When a modified agent definition or skill has no
 *   frontmatter sides in the change, or a side it must have is `null`.
 */
export default function judgeTrigger(change) {
	const reasons = change.files.flatMap((changed) =>
		judgeFile(changed, change.frontmatterSides),
	);
	const governanceDocuments = change.files
		.map((changed) => changed.path)
		.filter(isGovernanceDocument);

	return { reasons, governanceDocuments };
}

// The order of each list is the order of its reasons: a path gets the first
// entry it matches, and a file's frontmatter reasons come in key order.
const TRIGGER_PATHS = Object.freeze([
	'package.json',
	'package-lock.json',
	'.npmrc',
	'patches/**',
	'.github/**',
	'docusaurus.config.ts',
	'src/plugins/**',
	'sidebars/**',
	'babel.config.js',
	'scripts/**',
	'.husky/**',
	'.vscode/**',
	'.claude/settings*.json',
	'.claude/hooks/**',
	'.claude/commands/**',
	'.claude/workflows/**',
	'.mcp.json',
	'eslint.config.mjs',
	'eslint.fix.config.mjs',
	'eslint-rules/**',
	'vitest.config.ts',
	'vitest.workspace.ts',
	'stryker.config.mjs',
	'stryker/**',
	'tsconfig*.json',
	'**/.prettierrc.json',
	'.prettierignore',
	'**/.editorconfig',
	'**/.markdownlint-cli2.jsonc',
	'.ls-lint.yml',
	'**/.gitignore',
	'**/.gitattributes',
]);

const AGENT_KEYS = Object.freeze([
	'tools',
	'disallowedTools',
	'permissionMode',
	'skills',
	'mcpServers',
	'memory',
	'hooks',
	'model',
]);

const SKILL_KEYS = Object.freeze([
	'allowed-tools',
	'disallowed-tools',
	'hooks',
	'model',
	'context',
	'agent',
]);

// WHY the `u` flag beside `s`: grep reads a line as characters, so its `.`
// matches an emoji whole; without `u`, `.` matches half of one and the
// pattern around it fails.
const SINK =
	/innerHTML|outerHTML|insertAdjacentHTML|dangerouslySetInnerHTML|document\.write|srcdoc|createObjectURL|postMessage|onmessage|addEventListener\( *.message|new Worker\(|createElement\( *.iframe|<iframe|location\.(hash|search)|URLSearchParams|local-llm|eval\(|(^|[^a-zA-Z.])Function\(|import\(|child_process|execSync|execFile|spawnSync|spawn\(|exec\(|shell: *true|localStorage|sessionStorage/su;
const BUILD =
	/process\.env|node:|fs\/promises|from .(fs|https?|net|os|dns).|require\( *.(node:)?(fs|https?|net|os|dns).|fetch\(/su;
const HINT = /[cv|]8 ignore|node:coverage|Stryker (disable|restore)/su;

const ROOT_GOVERNANCE_FILES = Object.freeze([
	'dev.md',
	'humans.md',
	'contributing.md',
	'code-of-conduct.md',
]);

const SYMLINK_MODE = '120000';
const SUBMODULE_MODE = '160000';

const DETAIL_LENGTH = 200;
const COVERAGE_CRITERION = "— judged as checklist 4's v8 ignore pair item";

/**
 * A file's reasons in the order the contract gives: the per-file kinds
 * first, then its added lines in line order.
 *
 * @param {DiffFile} changed
 * @param {FrontmatterSides[]} frontmatterSides
 * @returns {TriggerReason[]}
 */
function judgeFile(changed, frontmatterSides) {
	const { path, status, newMode, newObject, isBinary, addedLines } = changed;
	const folded = foldAsciiCase(path);
	const triggerPath = TRIGGER_PATHS.find((glob) => matchesGlob(glob, folded));
	const agentOrSkillKeys = keysOfAgentOrSkill(folded);

	/** @type {TriggerReason[]} */
	const fileReasons = [];
	if (triggerPath !== undefined) {
		fileReasons.push(reasonOf('path', path, null, triggerPath));
	}
	if (isBinary) {
		fileReasons.push(reasonOf('binary', path, null, 'rendered binary'));
	}
	if (newMode === SYMLINK_MODE) {
		fileReasons.push(
			reasonOf('symlink', path, null, describeSymlink(addedLines)),
		);
	}
	if (newMode === SUBMODULE_MODE) {
		fileReasons.push(
			reasonOf('submodule', path, null, `submodule at ${newObject}`),
		);
	}
	if (agentOrSkillKeys !== null && status === 'added') {
		const added =
			agentOrSkillKeys === AGENT_KEYS
				? 'agent definition added'
				: 'skill added';
		fileReasons.push(reasonOf('agent-or-skill-added', path, null, added));
	}
	if (agentOrSkillKeys !== null && status === 'modified') {
		const sides = findSides(path, frontmatterSides);
		for (const detail of judgeFrontmatter(sides, agentOrSkillKeys)) {
			fileReasons.push(reasonOf('frontmatter', path, null, detail));
		}
	}

	const lineReasons = addedLines.flatMap((added) =>
		judgeLine(path, folded, added),
	);
	return [...fileReasons, ...lineReasons];
}

/**
 * Lower-cases A to Z only: a case-insensitive file system checks out
 * `SCRIPTS/x.mjs` where `scripts/x.mjs` would be, and the lists are written
 * in lower case.
 *
 * @param {string} path
 * @returns {string}
 */
function foldAsciiCase(path) {
	return path.replace(/[A-Z]/g, (letter) => letter.toLowerCase());
}

/**
 * The lists' glob forms: `**\/<name>` at any depth, `<dir>/**` for every
 * path under `<dir>/`, `*` for a run of characters within one segment, and
 * any other text literally. The `s` flag lets `.` cross a newline, which a
 * path may hold.
 *
 * @param {string} glob
 * @param {string} folded
 * @returns {boolean}
 */
function matchesGlob(glob, folded) {
	const source = glob
		.split(/(\*\*\/|\/\*\*|\*)/)
		.map(toPatternSource)
		.join('');
	return new RegExp(`^${source}$`, 's').test(folded);
}

/**
 * @param {string} part
 * @returns {string}
 */
function toPatternSource(part) {
	if (part === '**/') return '(?:.*/)?';
	if (part === '/**') return '/.*';
	if (part === '*') return '[^/]*';
	return part.replace(/\W/g, '\\$&');
}

/**
 * Only the root's `.claude/` loads agents and skills: a nested one is a
 * governance document and nothing more.
 *
 * @param {string} folded
 * @returns {readonly string[] | null} The grant-or-load keys of its kind, or
 *   `null` when the path is neither an agent definition nor a skill.
 */
function keysOfAgentOrSkill(folded) {
	if (folded.startsWith('.claude/agents/') && folded.endsWith('.md')) {
		return AGENT_KEYS;
	}
	if (/^\.claude\/skills\/[^/]+\/skill\.md$/.test(folded)) return SKILL_KEYS;
	return null;
}

/**
 * @param {ReasonKind} kind
 * @param {string} path
 * @param {number | null} line
 * @param {string} detail
 * @returns {TriggerReason}
 */
function reasonOf(kind, path, line, detail) {
	return { kind, path, line, detail };
}

/**
 * @param {AddedLine[]} addedLines
 * @returns {string}
 */
function describeSymlink(addedLines) {
	const [target] = addedLines;
	return target === undefined
		? 'symlink'
		: `symlink to ${cutText(target.text)}`;
}

/**
 * @param {string} text
 * @returns {string}
 */
function cutText(text) {
	// WHY spread: it splits by code point, so an emoji is never cut in half.
	const characters = [...text];
	if (characters.length <= DETAIL_LENGTH) return text;
	return `${characters.slice(0, DETAIL_LENGTH).join('')}…`;
}

/**
 * @param {string} path
 * @param {FrontmatterSides[]} frontmatterSides
 * @returns {{ baseText: string, changeText: string }}
 */
function findSides(path, frontmatterSides) {
	const sides = frontmatterSides.find((entry) => entry.path === path);
	if (sides === undefined) {
		throw new Error(
			`judgeTrigger: the modified agent definition or skill ${path} has no frontmatter sides`,
		);
	}
	const { baseText, changeText } = sides;
	if (baseText === null || changeText === null) {
		throw new Error(
			`judgeTrigger: the modified agent definition or skill ${path} lacks a frontmatter side`,
		);
	}
	return { baseText, changeText };
}

/**
 * The first of the three checks that holds gives the file's one reason and
 * no key is compared; otherwise each grant-or-load key whose value differs.
 *
 * @param {{ baseText: string, changeText: string }} sides
 * @param {readonly string[]} keys
 * @returns {string[]} Each reason's detail.
 */
function judgeFrontmatter({ baseText, changeText }, keys) {
	// 1. A `---` inside the fenced block, which hides the keys after it from
	// the harness.
	const blocks = [readFencedBlock(baseText), readFencedBlock(changeText)];
	if (blocks.some(holdsFenceText)) {
		return ['--- between the frontmatter fences'];
	}

	// 2. No fenced block, a parse error or a value that is not a mapping.
	const [base, changed] = blocks.map(parseMapping);
	if (base === null || changed === null) return ['frontmatter does not parse'];

	// 3. A merge key, which parsers disagree on.
	if (holdsMergeKey(base) || holdsMergeKey(changed)) {
		return ['merge key in the frontmatter'];
	}

	return keys.filter((key) => !hasSameValue(base, changed, key));
}

/**
 * @param {string} text
 * @returns {string[] | null} The lines between the fences, or `null` when
 *   the text has no fenced block.
 */
function readFencedBlock(text) {
	const lines = text.split('\n');
	if (lines[0] !== '---') return null;
	const closing = lines.indexOf('---', 1);
	return closing === -1 ? null : lines.slice(1, closing);
}

/**
 * @param {string[] | null} block
 * @returns {boolean}
 */
function holdsFenceText(block) {
	return block !== null && block.some((line) => line.includes('---'));
}

/**
 * @param {string[] | null} block
 * @returns {Record<string, unknown> | null}
 */
function parseMapping(block) {
	if (block === null) return null;
	const source = block.join('\n');
	try {
		// WHY 'error': 'silent' swallows errors such as a duplicate key, which
		// must not read as a frontmatter that parsed, and 'warn' prints yaml's
		// warnings to stderr, past the escape step every printed line passes.
		const parsed = parse(source, { logLevel: 'error' });
		return isMapping(parsed) ? parsed : null;
	} catch {
		return null;
	}
}

/**
 * A plain object only: a YAML tag such as `!!omap` parses to a `Map`, whose
 * entries no key lookup reads.
 *
 * @param {unknown} value
 * @returns {value is Record<string, unknown>}
 */
function isMapping(value) {
	return isNode(value) && Object.getPrototypeOf(value) === Object.prototype;
}

/**
 * Walks every node once: an alias inside its own anchor parses to a cyclic
 * value, so a visited node is skipped and the walk goes on with the rest.
 *
 * @param {Record<string, unknown>} frontmatter
 * @returns {boolean}
 */
function holdsMergeKey(frontmatter) {
	const visited = new Set();
	/** @type {unknown[]} */
	const pending = [frontmatter];
	while (pending.length > 0) {
		const node = pending.pop();
		if (isNode(node) && !visited.has(node)) {
			visited.add(node);
			if (hasOwnMergeKey(node)) return true;
			pending.push(...childrenOf(node));
		}
	}
	return false;
}

/**
 * `!!omap` parses to a `Map` and `!!set` to a `Set`, whose members are the
 * set's mapping keys.
 *
 * @param {object} node
 * @returns {boolean}
 */
function hasOwnMergeKey(node) {
	if (node instanceof Map || node instanceof Set) return node.has('<<');
	return Object.hasOwn(node, '<<');
}

/**
 * @param {object} node
 * @returns {unknown[]}
 */
function childrenOf(node) {
	if (node instanceof Map) return [...node.keys(), ...node.values()];
	if (node instanceof Set) return [...node];
	return Object.values(node);
}

/**
 * A key present on one side only differs.
 *
 * @param {Record<string, unknown>} base
 * @param {Record<string, unknown>} changed
 * @param {string} key
 * @returns {boolean}
 */
function hasSameValue(base, changed, key) {
	const isOnBase = Object.hasOwn(base, key);
	if (isOnBase !== Object.hasOwn(changed, key)) return false;
	// WHY isDeepStrictEqual: YAML tags parse to a Set, Map, Date or Buffer,
	// whose content no own-key walk reads; it compares their content, and
	// counts two values cyclic in the same shape as equal.
	return !isOnBase || isDeepStrictEqual(base[key], changed[key]);
}

/**
 * @param {unknown} value
 * @returns {value is object}
 */
function isNode(value) {
	return typeof value === 'object' && value !== null;
}

/**
 * A line's `sink` comes before its `coverage-directive`.
 *
 * @param {string} path
 * @param {string} folded
 * @param {AddedLine} added
 * @returns {TriggerReason[]}
 */
function judgeLine(path, folded, { line, text }) {
	/** @type {TriggerReason[]} */
	const lineReasons = [];
	const isSource = folded.startsWith('src/');
	const isMdx = folded.startsWith('spiralearn/') && folded.endsWith('.mdx');

	if (isSource && SINK.test(text)) {
		lineReasons.push(reasonOf('sink', path, line, cutText(text)));
	}
	if (isMdx && (SINK.test(text) || BUILD.test(text))) {
		lineReasons.push(reasonOf('build', path, line, cutText(text)));
	}
	if (isSource && HINT.test(text)) {
		const detail = `${cutText(text)} ${COVERAGE_CRITERION}`;
		lineReasons.push(reasonOf('coverage-directive', path, line, detail));
	}
	return lineReasons;
}

/**
 * Every changed path inside a `.claude/` folder at any depth, every
 * `CLAUDE.md` and `CLAUDE.local.md` at any depth, and the root's own
 * governance files.
 *
 * @param {string} path
 * @returns {boolean}
 */
function isGovernanceDocument(path) {
	const folded = foldAsciiCase(path);
	const name = folded.slice(folded.lastIndexOf('/') + 1);
	return (
		folded.startsWith('.claude/') ||
		folded.includes('/.claude/') ||
		name === 'claude.md' ||
		name === 'claude.local.md' ||
		ROOT_GOVERNANCE_FILES.includes(folded) ||
		/^agents[^/]*\.md$/.test(folded)
	);
}
