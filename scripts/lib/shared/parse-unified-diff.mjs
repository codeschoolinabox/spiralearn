/**
 * The unified-diff reading (scripts/DOCS.md § Shared leaves) — the security
 * trigger's Parse phase, and the governance checker's changed lines: one git
 * diff, run once for its NUL-delimited raw listing and once for its patch,
 * becomes the changed files, in listing order, each with its added lines. Pure.
 * The listing is `parseChangedPaths`' input (`--raw -z --no-renames`); the
 * patch is the same diff's `-p -U0 --no-color --no-ext-diff --no-textconv
 * --no-renames --full-index --src-prefix=a/ --dst-prefix=b/ --submodule=short`
 * output:
 *
 * - The listing is read by `parseChangedPaths`; each record's path is the
 *   changed file's path, verbatim. Its status comes from the record's sides:
 *   no base side → `added`, no changed side → `deleted`, both → `modified` (a
 *   mode or type change included). Its `newMode` and `newObject` are the
 *   changed side's mode and object name, each `null` for a deleted file.
 * - The patch is a run of sections, each opening with a `diff --git` line;
 *   any text before the first section, or a line no section can hold (git's
 *   `* Unmerged path` included), throws. Sections pair with the records in
 *   order, one each — except a type change, whose sides' modes differ in kind
 *   (regular file `100644`/`100755`, symlink `120000`, submodule `160000`):
 *   git writes it as two sections of its path, the old kind's deletion then
 *   the new kind's addition, and both pair with its one record, the added
 *   lines taken from the second (none when the pair is binary, below). A
 *   record with a base side whose changed side is the working tree's, not
 *   yet hashed — its object name all zeros under a mode, as a diff of the
 *   working tree writes it for a file whose stat changed (only the
 *   governance checker's reading, which is not `--cached`, produces one) —
 *   may have no section: git found its content unchanged. It has none when
 *   the next section's `diff --git` line names another path, or no section
 *   is left; it is then a `modified` file with no lines, and that next
 *   section pairs with the next record. An added record always has a
 *   section, so one with none throws: a path unstaged between the
 *   governance checker's two git calls lists as added with no section, and
 *   fails closed rather than reading as an added file with no lines. A
 *   section left over, or any other record left with no section, throws.
 * - Each path a section's header names must be its record's path, or throws
 *   naming the record's path: the `diff --git` line is compared whole with
 *   `diff --git a/<path> b/<path>` (it cannot be split where a path holds a
 *   space); the `---`, `+++` and `Binary files … and … differ` lines name
 *   `a/<path>`, `b/<path>`, or `/dev/null` on the side the record lacks. Each
 *   name is read back from git's C-quoting first — a name in double quotes,
 *   with `\"`, `\\`, `\a`, `\b`, `\t`, `\n`, `\v`, `\f`, `\r` and three-digit
 *   octal escapes of UTF-8 bytes — and a `---`/`+++` name loses the trailing
 *   tab git adds after a name holding a space, quoted or not.
 * - A section's `index <a>..<b>[ <mode>]` line, where it has one, must name
 *   its record's object names, or throws naming the record's path: on each
 *   side where neither the record's object name nor the line's is all zeros
 *   (a type change's sections write zeros for the kind they lack; a working
 *   tree side's record writes zeros while its line names the hash git
 *   computed), the line's name must equal the record's — whole under
 *   `--full-index`, as the trigger asks; an abbreviated name, from a patch
 *   asked without it, must be a prefix of the record's. Without this a
 *   peer re-staging a file between the two git calls would pair one content's
 *   lines with another's listing record. The other header lines (`new file
 *   mode`, `deleted file mode`, `old mode`, `new mode`) are read past.
 * - A `Binary files … differ` line makes the file `isBinary`; a binary file
 *   carries no lines. For a type change, a `Binary files` line in either of
 *   its two sections makes the pair binary, and neither section's lines are
 *   kept — git's numstat counts such a pair binary whole, and a symlink's
 *   target beside a binary side is not read. (A mode-only change to a binary
 *   file has no such line; the trigger's reading marks it binary from its
 *   numstat.)
 * - Hunks are read by their header's counts, never by a line's look: after a
 *   header line `@@ -<a>[,<b>] +<c>[,<d>]` and its closing at-signs, an
 *   omitted count meaning 1 and any text after the closing at-signs ignored,
 *   exactly `b` removed-or-context lines and `d` added-or-context lines
 *   follow. A `+` line is added (one whose text opens `++ ` too), a `-` line
 *   removed, a ` ` line context, counting toward both; a `\ No newline at end
 *   of file` line is skipped wherever it falls, between a hunk's removed and
 *   added lines included. The new-side line number starts at `c` and advances
 *   on each added or context line; each added line is kept as
 *   `{ line, text }`, its text without the `+` marker and with every character
 *   but the line's `\n`, a `\r` included. A hunk that ends before its counts,
 *   a line of another shape inside one, or a line after its counts that opens
 *   neither a hunk header nor a section throws.
 * - A deleted file, a mode-only change and an empty new file have no hunks,
 *   so no lines; a submodule — a record whose changed side's mode is
 *   `160000` — carries no lines, though git writes its `Subproject commit`
 *   line as an added one.
 *
 * @typedef {import('./types.mjs').DiffFile} DiffFile
 * @typedef {import('./types.mjs').AddedLine} AddedLine
 * @typedef {import('../check-staged-format/types.mjs').ChangedPath} ChangedPath
 */

import { Buffer } from 'node:buffer';
import parseChangedPaths from '../check-staged-format/parse-changed-paths.mjs';

/**
 * @typedef {object} SectionNames The names one section's `---`, `+++` and
 *   `Binary files` lines must give: `a/<path>`, `b/<path>` or `/dev/null`.
 * @property {string} oldName
 * @property {string} newName
 *
 * @typedef {object} SectionRead What one section, or a type change's two,
 *   gives its record.
 * @property {boolean} isBinary
 * @property {AddedLine[]} addedLines
 */

/**
 * @param {{ listing: string, patch: string }} diff The raw listing and the
 *   patch of the same git diff, exactly as git wrote them.
 * @returns {DiffFile[]} In listing order.
 * @throws {Error} On a malformed listing, a section that does not pair with
 *   its record, or a hunk that does not match its counts — a patch never
 *   reads as a smaller change.
 */
export default function parseUnifiedDiff(diff) {
	const records = parseChangedPaths(diff.listing);
	const sections = splitSections(diff.patch);
	return pairSections(records, sections);
}

const SECTION_START = 'diff --git ';
const BINARY_START = 'Binary files ';
const NO_NEWLINE = '\\ No newline at end of file';
const DEV_NULL = '/dev/null';
const SUBMODULE_MODE = '160000';
const ALL_ZEROS = /^0+$/;
const MODE_LINE =
	/^(?:old mode|new mode|deleted file mode|new file mode) [0-7]{6}$/;
const INDEX_LINE = /^index ([0-9a-f]+)\.\.([0-9a-f]+)(?: [0-7]{6})?$/;
// The old side's start is never read: only the new side numbers added lines.
const HUNK_HEADER = /^@@ -\d+(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/;
// git's C-quoting: a byte above `\377` cannot be one, so the first octal digit
// stops at 3.
const QUOTED_NAME = /^"((?:[^"\\]|\\(?:[0-3][0-7]{2}|[abtnvfr"\\]))*)"/;
const QUOTED_PART = /\\([0-3][0-7]{2}|[abtnvfr"\\])|[^\\]+/g;
/** @type {Record<string, number>} */
const NAMED_ESCAPES = {
	a: 7,
	b: 8,
	t: 9,
	n: 10,
	v: 11,
	f: 12,
	r: 13,
	'"': 34,
	'\\': 92,
};

/**
 * @param {string} patch
 * @returns {string[][]} Each section's lines, its `diff --git` line first.
 */
function splitSections(patch) {
	const lines = patch === '' ? [] : patch.replace(/\n$/, '').split('\n');
	// The first run holds whatever comes before the first section, which must
	// be nothing.
	/** @type {string[][]} */
	const runs = [[]];
	for (const line of lines) {
		if (line.startsWith(SECTION_START)) runs.push([line]);
		else runs[runs.length - 1].push(line);
	}
	const [beforeFirst, ...sections] = runs;
	if (beforeFirst.length > 0) throw doesNotPair(beforeFirst[0]);
	return sections;
}

/**
 * @param {ChangedPath[]} records
 * @param {string[][]} sections
 * @returns {DiffFile[]}
 */
function pairSections(records, sections) {
	/** @type {DiffFile[]} */
	const files = [];
	let next = 0;
	for (const record of records) {
		if (isSectionless(record, sections[next])) {
			files.push(toDiffFile(record, { isBinary: false, addedLines: [] }));
			continue;
		}
		const names = expectSectionNames(record);
		const own = sections.slice(next, next + names.length);
		if (own.length < names.length) throw doesNotPair(record.path);
		files.push(toDiffFile(record, readSections(record, own, names)));
		next += names.length;
	}
	const leftOver = sections[next];
	if (leftOver !== undefined) throw doesNotPair(leftOver[0]);
	return files;
}

/**
 * A stat-only record — a base side, and a changed side not yet hashed — has no
 * section when git found its content unchanged: the next section names another
 * path, or none is left. An added record always has one: a path unstaged
 * between the two git calls lists as added with no section, and must not read
 * as an added file with no lines.
 *
 * @param {ChangedPath} record
 * @param {string[] | undefined} nextSection
 * @returns {boolean}
 */
function isSectionless(record, nextSection) {
	const isStatOnly =
		record.base !== null &&
		record.index !== null &&
		ALL_ZEROS.test(record.index.objectId);
	if (!isStatOnly) return false;
	return nextSection === undefined || !namesPath(nextSection[0], record.path);
}

/**
 * A type change is two sections, the old kind's deletion then the new kind's
 * addition; every other record is one.
 *
 * @param {ChangedPath} record
 * @returns {SectionNames[]}
 */
function expectSectionNames(record) {
	const oldName = `a/${record.path}`;
	const newName = `b/${record.path}`;
	if (isTypeChange(record)) {
		return [
			{ oldName, newName: DEV_NULL },
			{ oldName: DEV_NULL, newName },
		];
	}
	return [
		{
			oldName: record.base === null ? DEV_NULL : oldName,
			newName: record.index === null ? DEV_NULL : newName,
		},
	];
}

/**
 * @param {ChangedPath} record
 * @returns {boolean}
 */
function isTypeChange(record) {
	if (record.base === null || record.index === null) return false;
	return kindOf(record.base.mode) !== kindOf(record.index.mode);
}

/**
 * The file-type bits (`S_IFMT`, `0170000`) are a six-digit mode's first two
 * octal digits: `10` a regular file, `12` a symlink, `16` a submodule.
 *
 * @param {string} mode
 * @returns {string}
 */
function kindOf(mode) {
	return mode.slice(0, 2);
}

/**
 * @param {ChangedPath} record
 * @param {string[][]} sections One, or a type change's two.
 * @param {SectionNames[]} names One per section.
 * @returns {SectionRead}
 */
function readSections(record, sections, names) {
	const reads = sections.map((section, i) =>
		readSection(section, record, names[i]),
	);
	const isBinary = reads.some((read) => read.isBinary);
	// A submodule's `Subproject commit` line is read by its hunk's counts, but
	// it is not text the change adds.
	const isSubmodule = record.index?.mode === SUBMODULE_MODE;
	// The last section's lines: a type change's are its addition's.
	const lastLines = reads.slice(-1).flatMap((read) => read.addedLines);
	return {
		isBinary,
		addedLines: isBinary || isSubmodule ? [] : lastLines,
	};
}

/**
 * @param {string[]} lines The section's lines, its `diff --git` line first.
 * @param {ChangedPath} record
 * @param {SectionNames} names
 * @returns {SectionRead}
 */
function readSection(lines, record, names) {
	const { path } = record;
	const [gitLine, ...rest] = lines;
	if (!namesPath(gitLine, path)) throw doesNotPair(path);

	const headerLength = countHeaderLines(rest, record);
	const body = rest.slice(headerLength);
	const [first, second, ...hunkLines] = body;
	if (first === undefined) return { isBinary: false, addedLines: [] };

	if (first.startsWith(BINARY_START)) {
		const isNamed = namesBoth(
			first.slice(BINARY_START.length),
			names,
			' and ',
			' differ',
		);
		if (!isNamed || second !== undefined) throw doesNotPair(path);
		return { isBinary: true, addedLines: [] };
	}

	const isNamed =
		isNameLine(first, '--- ', names.oldName) &&
		isNameLine(second, '+++ ', names.newName);
	if (!isNamed) throw doesNotPair(path);
	return { isBinary: false, addedLines: readHunks(hunkLines, path) };
}

/**
 * Reads past the mode lines and checks the `index` line, where there is one.
 *
 * @param {string[]} lines The section's lines after its `diff --git` line.
 * @param {ChangedPath} record
 * @returns {number} How many of the lines are header lines.
 */
function countHeaderLines(lines, record) {
	let count = 0;
	for (const line of lines) {
		const index = INDEX_LINE.exec(line);
		if (index !== null) checkIndexLine(index, record);
		else if (!MODE_LINE.test(line)) break;
		count += 1;
	}
	return count;
}

/**
 * Without this check a file re-staged between the two git calls would pair
 * one content's lines with another's listing record.
 *
 * @param {RegExpExecArray} index
 * @param {ChangedPath} record
 */
function checkIndexLine(index, record) {
	const [, oldObject, newObject] = index;
	const isSame =
		isSameObject(oldObject, record.base?.objectId) &&
		isSameObject(newObject, record.index?.objectId);
	if (!isSame) throw doesNotPair(record.path);
}

/**
 * All zeros on either side names no object to compare — a type change's
 * section for the kind it lacks, or a working-tree side git hashed only for
 * the patch. An abbreviated name, from a patch asked without `--full-index`,
 * is a prefix of the whole one.
 *
 * @param {string} lineObject
 * @param {string | undefined} recordObject Undefined for an absent side.
 * @returns {boolean}
 */
function isSameObject(lineObject, recordObject) {
	if (recordObject === undefined) return true;
	if (ALL_ZEROS.test(lineObject) || ALL_ZEROS.test(recordObject)) return true;
	return recordObject.startsWith(lineObject);
}

/**
 * The `diff --git` line is read whole: it cannot be split at a space, since a
 * path may hold one.
 *
 * @param {string} gitLine
 * @param {string} path
 * @returns {boolean}
 */
function namesPath(gitLine, path) {
	return namesBoth(
		gitLine.slice(SECTION_START.length),
		{ oldName: `a/${path}`, newName: `b/${path}` },
		' ',
		'',
	);
}

/**
 * @param {string} text
 * @param {SectionNames} names
 * @param {string} separator
 * @param {string} ending
 * @returns {boolean}
 */
function namesBoth(text, names, separator, ending) {
	const afterOld = readPastName(text, names.oldName);
	if (afterOld === null || !afterOld.startsWith(separator)) return false;
	return (
		readPastName(afterOld.slice(separator.length), names.newName) === ending
	);
}

/**
 * git adds a tab after a `---` or `+++` name holding a space, quoted or not.
 *
 * @param {string | undefined} line
 * @param {string} marker `--- ` or `+++ `.
 * @param {string} name
 * @returns {boolean}
 */
function isNameLine(line, marker, name) {
	if (line === undefined || !line.startsWith(marker)) return false;
	const rest = readPastName(line.slice(marker.length), name);
	return rest === '' || rest === '\t';
}

/**
 * An unquoted name is matched by its expected text, since it may hold a space
 * and so cannot be split from what follows it; a quoted one is read back from
 * git's C-quoting.
 *
 * @param {string} text
 * @param {string} name
 * @returns {string | null} The text after the name, or null where the text
 *   does not open with it.
 */
function readPastName(text, name) {
	const quoted = QUOTED_NAME.exec(text);
	if (quoted === null) {
		return text.startsWith(name) ? text.slice(name.length) : null;
	}
	return unquote(quoted[1]) === name ? text.slice(quoted[0].length) : null;
}

/**
 * @param {string} quoted A quoted name's text between its double quotes.
 * @returns {string}
 */
function unquote(quoted) {
	const bytes = [...quoted.matchAll(QUOTED_PART)].flatMap(toBytes);
	return Buffer.from(bytes).toString('utf8');
}

/**
 * @param {RegExpExecArray} part An escape, or a run of plain characters.
 * @returns {number[]}
 */
function toBytes([plain, escape]) {
	if (escape === undefined) return [...Buffer.from(plain)];
	return [NAMED_ESCAPES[escape] ?? Number.parseInt(escape, 8)];
}

/**
 * Exactly a hunk header's counts of lines follow it: a removed or context line
 * counts toward the old side, an added or context line toward the new. Once
 * both counts are spent, the next line must open a hunk.
 *
 * @param {string[]} lines A section's lines after its `+++` line.
 * @param {string} path The record's path, for the error.
 * @returns {AddedLine[]}
 */
function readHunks(lines, path) {
	/** @type {AddedLine[]} */
	const addedLines = [];
	let oldLeft = 0;
	let newLeft = 0;
	let lineNumber = 0;
	for (const line of lines) {
		const marker = line[0];
		if (line === NO_NEWLINE) continue;
		if (oldLeft === 0 && newLeft === 0) {
			const [, oldCount, newStart, newCount] = HUNK_HEADER.exec(line) ?? [];
			if (newStart === undefined) throw doesNotPair(path);
			oldLeft = countOf(oldCount);
			newLeft = countOf(newCount);
			lineNumber = Number(newStart);
		} else if (marker === '+' && newLeft > 0) {
			addedLines.push({ line: lineNumber, text: line.slice(1) });
			newLeft -= 1;
			lineNumber += 1;
		} else if (marker === '-' && oldLeft > 0) {
			oldLeft -= 1;
		} else if (marker === ' ' && oldLeft > 0 && newLeft > 0) {
			oldLeft -= 1;
			newLeft -= 1;
			lineNumber += 1;
		} else {
			throw doesNotPair(path);
		}
	}
	if (oldLeft > 0 || newLeft > 0) throw doesNotPair(path);
	return addedLines;
}

/**
 * @param {string | undefined} count A hunk header's count; omitted means 1.
 * @returns {number}
 */
function countOf(count) {
	return count === undefined ? 1 : Number(count);
}

/**
 * @param {string} subject The record's path, or a line that pairs with no
 *   record.
 * @returns {Error}
 */
function doesNotPair(subject) {
	return new Error(
		`parseUnifiedDiff: the patch does not pair with its listing at ${JSON.stringify(subject)}`,
	);
}

/**
 * @param {ChangedPath} record
 * @param {SectionRead} read
 * @returns {DiffFile}
 */
function toDiffFile(record, read) {
	return {
		path: record.path,
		status: statusOf(record),
		newMode: record.index?.mode ?? null,
		newObject: record.index?.objectId ?? null,
		isBinary: read.isBinary,
		addedLines: read.addedLines,
	};
}

/**
 * @param {ChangedPath} record
 * @returns {DiffFile['status']}
 */
function statusOf(record) {
	if (record.base === null) return 'added';
	if (record.index === null) return 'deleted';
	return 'modified';
}
