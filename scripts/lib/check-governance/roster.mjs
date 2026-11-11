/**
 * The roster check (scripts/README.md § Scope of each check): every `.md`
 * file under `.claude/agents/` is read, at any depth — a file named only
 * `.md` included, its stem empty and so off the shape below.
 *
 * - A file in a folder below `.claude/agents/` is an error, because the
 *   harness loads it as an agent: one whole-document finding, its frontmatter
 *   not otherwise judged here.
 * - Every agent definition directly under `.claude/agents/` opens with a
 *   closed `---` frontmatter, with no blank line, no indented first line, no
 *   line-break character but the newline (a carriage return, U+0085, U+2028
 *   or U+2029), no unindented key that repeats and no indented line under
 *   `name:`, whose every unindented line is a plain `key:` line, one of them
 *   `name:`. Anything else is malformed: one whole-document finding whose
 *   message is, whole, `malformed frontmatter in <path> — expected a closed
 *   --- block opening the file, with no blank line, no indented first line,
 *   no line-break character but the newline (a carriage return, U+0085,
 *   U+2028 or U+2029), no repeated key and no indented line under name:,
 *   whose every unindented line is a plain key: line, one of them name:`.
 * - A value is the text after `key: ` with trailing spaces and tabs trimmed —
 *   no other character — and is never unquoted: `name: 'x'` keeps its quotes,
 *   and `model: inherit` followed by U+00A0 is not `inherit`.
 * - The name and the file stem each match `^[a-z0-9][a-z0-9-]*$` and are
 *   equal: otherwise one finding at the name line, its message naming the
 *   name, the stem and each cause — the name's shape, the stem's shape, the
 *   two differing.
 * - The registered `reviewer` (`reviewer.md`) pins no model — its `model:` is
 *   absent or the one line `model: inherit`, with no indented line under it;
 *   any other reviewer `model:` is a finding at its line.
 * - A corpus with no `.claude/agents/reviewer.md` is a whole-document finding
 *   on that path; a file below the directory named `reviewer.md` is not it.
 *
 * Every finding is an error and attributes to the agent file; DEV.md is not
 * read.
 *
 * @typedef {import('./types.mjs').ParsedDocument} ParsedDocument
 * @typedef {import('./types.mjs').Finding} Finding
 */

/**
 * @param {ParsedDocument[]} parsedDocs
 * @returns {Finding[]}
 */
export default function checkRoster(parsedDocs) {
	const agentFiles = parsedDocs.filter(isUnderAgentsDirectory);
	const findings = agentFiles.flatMap(checkAgentFile);

	const hasReviewer = agentFiles.some((doc) => doc.path === REVIEWER_PATH);
	if (hasReviewer) return findings;
	return [...findings, missingReviewer()];
}

const AGENTS_DIRECTORY = '.claude/agents/';
// An agent definition sits directly under the directory; the one group is its
// file stem, empty for a file named only `.md`.
const AGENT_PATH = /^\.claude\/agents\/([^/]*)\.md$/;
const REVIEWER_PATH = '.claude/agents/reviewer.md';
// WHY this narrow: the harness looks a name up case-blind and strips its
// quotes, so only this shape gives one agent one name.
const AGENT_NAME = /^[a-z0-9][a-z0-9-]*$/;
const FENCE = '---';
// WHY: a YAML reader can break a line at these characters, not only at `\n`,
// so a key after one would be read there and missed by this line reader.
const YAML_LINE_BREAK = /[\r\u0085\u2028\u2029]/;
// WHY this narrow: a key of letters, digits, `-` or `_`, then a colon and a
// space or the line's end, is the one key shape YAML and a line reader read
// alike — a quoted key, a space before the colon, an explicit `?` key, a
// merge key and a comment line are all refused by it.
const KEY_LINE = /^([A-Za-z0-9_-]+):(?: |$)/;
// A value drops trailing spaces and tabs and no other character, so a
// trailing no-break space stays in it.
const TRAILING_SPACES_AND_TABS = /[ \t]+$/;

/**
 * @param {ParsedDocument} doc
 * @returns {boolean}
 */
function isUnderAgentsDirectory(doc) {
	return doc.path.startsWith(AGENTS_DIRECTORY) && doc.path.endsWith('.md');
}

/**
 * @param {ParsedDocument} doc A `.md` file under `.claude/agents/`.
 * @returns {Finding[]}
 */
function checkAgentFile(doc) {
	const direct = AGENT_PATH.exec(doc.path);
	// The harness loads a file in a folder below the directory as an agent
	// too, so it is an error whatever its frontmatter holds.
	if (direct === null) return [nestedFile(doc.path)];

	const frontmatter = readFrontmatter(doc.lines);
	if (frontmatter === null) return [malformedFrontmatter(doc.path)];

	const stem = direct[1];
	return [
		...checkName(doc.path, frontmatter.name, stem),
		...checkReviewerModel(doc.path, frontmatter.model),
	];
}

/**
 * @param {string} path
 * @param {{ value: string, line: number }} name
 * @param {string} stem
 * @returns {Finding[]} One finding naming each cause, or none.
 */
function checkName(path, name, stem) {
	const causes = [];
	if (!AGENT_NAME.test(name.value)) causes.push('the name is off the shape');
	if (!AGENT_NAME.test(stem)) causes.push('the stem is off the shape');
	if (name.value !== stem) causes.push('the two differ');
	if (causes.length === 0) return [];

	return [
		finding(
			path,
			name.line,
			`frontmatter name "${name.value}" and file stem "${stem}" must each match ${AGENT_NAME.source} and be equal — ${causes.join(', ')}`,
		),
	];
}

/**
 * @param {string} path
 * @param {{ value: string, line: number, linesUnder: string[] } | null} model
 * @returns {Finding[]}
 */
function checkReviewerModel(path, model) {
	if (path !== REVIEWER_PATH || model === null || isInherit(model)) return [];

	// YAML folds the indented lines under a key into its value, so
	// `model: inherit` with `opus` under it pins "inherit opus".
	const pinned = [model.value, ...model.linesUnder]
		.filter((part) => part !== '')
		.join(' ');
	return [
		finding(
			path,
			model.line,
			`the reviewer pins model "${pinned}" — expected no model: line, or the one line model: inherit with no indented line under it`,
		),
	];
}

/**
 * A value is the exact text after `key: `, trailing spaces and tabs trimmed
 * and never unquoted, so `name: 'reviewer'` does not name the stem `reviewer`.
 * An indented line continues the key line above it and is not read as a key.
 *
 * @param {string[]} lines Fence-blanked file lines, so a code fence inside the
 *   frontmatter reads as blank lines.
 * @returns {{ name: { value: string, line: number }, model: { value: string, line: number, linesUnder: string[] } | null } | null}
 *   The `name:` and `model:` key lines, or null when the frontmatter is
 *   malformed.
 */
function readFrontmatter(lines) {
	if (lines[0] !== FENCE) return null;
	const close = lines.indexOf(FENCE, 1);
	if (close === -1) return null;
	// No key line sits above the first line for an indented one to continue.
	if (isIndented(lines[1])) return null;

	const keyLines = [];
	for (let i = 1; i < close; i += 1) {
		const text = lines[i];
		if (text.trim() === '') return null;
		if (YAML_LINE_BREAK.test(text)) return null;
		if (isIndented(text)) continue;
		const match = KEY_LINE.exec(text);
		if (match === null) return null;
		keyLines.push({
			key: match[1],
			value: text.slice(match[0].length).replace(TRAILING_SPACES_AND_TABS, ''),
			line: i + 1,
			linesUnder: readLinesUnder(lines, i + 1),
		});
	}

	const keys = keyLines.map((keyLine) => keyLine.key);
	if (new Set(keys).size !== keys.length) return null;
	const name = keyLines.find((keyLine) => keyLine.key === 'name');
	if (name === undefined) return null;
	// The harness joins an indented line under `name:` to the name.
	if (name.linesUnder.length > 0) return null;
	const model = keyLines.find((keyLine) => keyLine.key === 'model') ?? null;
	return { name, model };
}

/**
 * YAML indents with spaces only, so a line opening with a tab is an
 * unindented line, held to the key-line shape.
 *
 * @param {string} text
 * @returns {boolean}
 */
function isIndented(text) {
	return text.startsWith(' ');
}

/**
 * @param {string[]} lines
 * @param {number} start The index of the line after a key line.
 * @returns {string[]} The indented lines from `start` on, trimmed — the key's
 *   continuation. The closing fence is unindented, so the read stops by it.
 */
function readLinesUnder(lines, start) {
	const linesUnder = [];
	for (let i = start; isIndented(lines[i]); i += 1) {
		linesUnder.push(lines[i].trim());
	}
	return linesUnder;
}

/**
 * @param {{ value: string, linesUnder: string[] }} model
 * @returns {boolean}
 */
function isInherit(model) {
	return model.value === 'inherit' && model.linesUnder.length === 0;
}

/**
 * @param {string} path
 * @returns {Finding}
 */
function nestedFile(path) {
	return finding(
		path,
		null,
		`${path} sits in a folder below ${AGENTS_DIRECTORY}, and the harness loads it as an agent — expected every agent definition directly under ${AGENTS_DIRECTORY}`,
	);
}

/**
 * @param {string} path
 * @returns {Finding}
 */
function malformedFrontmatter(path) {
	return finding(
		path,
		null,
		`malformed frontmatter in ${path} — expected a closed --- block opening the file, with no blank line, no indented first line, no line-break character but the newline (a carriage return, U+0085, U+2028 or U+2029), no repeated key and no indented line under name:, whose every unindented line is a plain key: line, one of them name:`,
	);
}

/**
 * @returns {Finding}
 */
function missingReviewer() {
	return finding(
		REVIEWER_PATH,
		null,
		`${REVIEWER_PATH} is missing — a roster with no reviewer must never pass`,
	);
}

/**
 * @param {string} path
 * @param {number | null} line
 * @param {string} message
 * @returns {Finding}
 */
function finding(path, line, message) {
	return { path, line, check: 'roster', severity: 'error', message };
}
