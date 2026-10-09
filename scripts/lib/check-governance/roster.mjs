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
	const agents = parsedDocs.filter(isAgentDefinition);
	const findings = agents.flatMap(checkAgent);

	const hasReviewer = agents.some((doc) => doc.path === REVIEWER_PATH);
	if (hasReviewer) return findings;
	return [...findings, missingReviewer()];
}

// Only the files directly under `.claude/agents/` are read; a file in a folder
// below it is the named skip.
const AGENT_PATH = /^\.claude\/agents\/([^/]+)\.md$/;
const REVIEWER_PATH = '.claude/agents/reviewer.md';
const FENCE = '---';
// WHY: a YAML reader can break a line at these characters, not only at `\n`,
// so a key after one would be read there and missed by this line reader.
const YAML_LINE_BREAK = /[\r\u0085\u2028\u2029]/;
// WHY this narrow: a key of letters, digits, `-` or `_`, then a colon and a
// space or the line's end, is the one key shape YAML and a line reader read
// alike — a quoted key, a space before the colon, an explicit `?` key, a
// merge key and a comment line are all refused by it.
const KEY_LINE = /^([A-Za-z0-9_-]+):(?: |$)/;

/**
 * @param {ParsedDocument} doc
 * @returns {boolean}
 */
function isAgentDefinition(doc) {
	return AGENT_PATH.test(doc.path);
}

/**
 * @param {ParsedDocument} doc An agent definition.
 * @returns {Finding[]}
 */
function checkAgent(doc) {
	const frontmatter = readFrontmatter(doc.lines);
	if (frontmatter === null) return [malformedFrontmatter(doc.path)];

	// The path matched AGENT_PATH, so replacing it whole with its one group
	// leaves the file stem.
	const stem = doc.path.replace(AGENT_PATH, '$1');
	const { name, model } = frontmatter;

	/** @type {Finding[]} */
	const findings = [];
	if (name.value !== stem) {
		findings.push(
			finding(
				doc.path,
				name.line,
				`frontmatter name "${name.value}" differs from the file stem "${stem}"`,
			),
		);
	}
	if (doc.path === REVIEWER_PATH && model !== null && !isInherit(model)) {
		// YAML folds the indented lines under a key into its value, so
		// `model: inherit` with `opus` under it pins "inherit opus".
		const pinned = [model.value, ...model.linesUnder].join(' ').trim();
		findings.push(
			finding(
				doc.path,
				model.line,
				`the reviewer pins model "${pinned}" — expected no model: line, or the one line model: inherit with no indented line under it`,
			),
		);
	}
	return findings;
}

/**
 * A value is the exact text after `key: `, trailing whitespace trimmed and
 * never unquoted, so `name: 'reviewer'` does not name the stem `reviewer`.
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
			value: text.slice(match[0].length).trimEnd(),
			line: i + 1,
			linesUnder: readLinesUnder(lines, i + 1),
		});
	}

	const keys = keyLines.map((keyLine) => keyLine.key);
	if (new Set(keys).size !== keys.length) return null;
	const name = keyLines.find((keyLine) => keyLine.key === 'name');
	if (name === undefined) return null;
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
function malformedFrontmatter(path) {
	return finding(
		path,
		null,
		`malformed frontmatter in ${path} — expected a closed --- block opening the file, with no blank line and no repeated key, whose every unindented line is a plain key: line, one of them name:`,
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
