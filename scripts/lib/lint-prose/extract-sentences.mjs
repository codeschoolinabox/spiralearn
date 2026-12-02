/**
 * The prose lint's Existing and Added phases share this step (scripts/DOCS.md
 * § Prose lint): a Markdown text into its sentences, in order. Pure: it reads
 * its argument and changes nothing. The exact rule, which scripts/README.md
 * § Prose lint's glossary points at:
 *
 * **Lines.** The text splits at `\n`; a `\r` ending a line is dropped. Line
 * numbers count from 1.
 *
 * **What holds no passage.** Each of these ends the passage before it and
 * adds nothing:
 *
 * - frontmatter: where line 1 is exactly `---`, every line through the next
 *   line that is exactly `---` (through the end where none is);
 * - a code fence: a line whose text, after any spaces and blockquote markers,
 *   opens with three or more backticks or tildes, every line after it, and the
 *   line that closes it (one whose text after any spaces and blockquote markers
 *   opens with at least as many of the same character); an unclosed fence runs
 *   to the end;
 * - an HTML comment: a line whose text after leading spaces opens `<!--`,
 *   through the line holding `-->` (through the end where none is);
 * - after any blockquote markers are dropped (below): a blank line; a heading
 *   (one to six `#`, then a space or the line's end); a table row (opening
 *   `|`); a line opening `:::`; a thematic break (three or more `-`, `*` or `_`, with
 *   only spaces between them).
 *
 * **Passages.** A line's leading blockquote markers — `>`s, each with one
 * optional space after it, and spaces before them — are dropped first. A line
 * that then opens with a list marker — spaces, then `-`, `*` or `+`, or digits
 * and `.` or `)`, then at least one space — starts a new passage, its marker
 * and that space dropped. Any other line continues the passage before it, or
 * starts one. A passage's lines are trimmed and joined with one space.
 *
 * **Code spans.** A run of n backticks opens a code span that the next run of
 * exactly n backticks in the passage closes; with no such run, the backticks
 * are plain text. Nothing below changes a code span's text but the whitespace
 * rule, and a link's target, any code span in it included, is dropped whole.
 *
 * **Markers dropped**, outside code spans: an inline link `[text](target)` —
 * the target holding no space, a `"title"` after a space allowed — becomes
 * `text`; every `*`; every `_` that is not between two letters or digits.
 * Then every whitespace run, inside code spans too, becomes one space.
 *
 * **Sentence ends.** A sentence ends at `.`, `?` or `!`, with any of `)`,
 * `]`, `"`, `'`, `”`, `’` right after it kept in the sentence, where a space
 * follows and then a capital `A`–`Z`, a backtick, `(`, `[`, `"`, `'`, `“` or
 * `‘`. It does not end there inside a code span; after `e.g.`, `i.e.`, `vs.`
 * or `cf.` (each opening the text or after a space or `(`); or at a `.` ending
 * a run of digits and dots that follows `§` and one space. The passage's end
 * ends the last sentence. Each sentence is trimmed; an empty one is dropped.
 *
 * **Each sentence** carries its `text` as above; its `line`, the line holding
 * its first character; and its `words`: its text split at spaces outside code
 * spans, each part that holds a code span or a letter or digit (`\p{L}`,
 * `\p{N}`) kept whole, in order.
 *
 * @typedef {import('./types.mjs').Sentence} Sentence
 *
 * In-file helper shapes, not part of the contract: a character of a passage
 * with its line, that character once it is known to sit in a code span or not,
 * and a prose line read.
 * @typedef {{ ch: string, line: number }} Char
 * @typedef {Char & { code: boolean }} Cell
 * @typedef {{ line: number, text: string, starts: boolean }} Entry
 */

const SENTENCE_MARKS = '.?!';
const CLOSERS = ')]"\'”’';

/**
 * @param {string} text A Markdown file's text, whole.
 * @returns {Sentence[]}
 */
export default function extractSentences(text) {
	const lines = text.split('\n').map(dropCarriageReturn);
	return assemblePassages(readLines(lines)).flatMap(passageSentences);
}

/**
 * @param {string} line
 * @returns {string}
 */
function dropCarriageReturn(line) {
	return line.endsWith('\r') ? line.slice(0, -1) : line;
}

/**
 * @param {string[]} lines
 * @returns {(Entry | undefined)[]} A prose line as its entry; a region of
 *   lines that hold no passage, or a line that ends one, as undefined.
 */
function readLines(lines) {
	/** @type {(Entry | undefined)[]} */
	const entries = [];
	let index = 0;
	while (index < lines.length) {
		const end = regionEnd(lines, index);
		if (end === -1) {
			entries.push(readProseLine(lines[index], index + 1));
			index += 1;
		} else {
			entries.push(undefined);
			index = end + 1;
		}
	}
	return entries;
}

/**
 * @param {string[]} lines
 * @param {number} index
 * @returns {number} Where the frontmatter, code fence or HTML comment opening
 *   at `index` ends, or -1 where none opens there.
 */
function regionEnd(lines, index) {
	const line = lines[index];
	if (index === 0 && line === '---') {
		return endOf(lines, index + 1, isFrontmatterEnd);
	}
	const fence = fenceRun(line);
	if (fence !== undefined) {
		return endOf(lines, index + 1, closesFence(fence));
	}
	if (/^ *<!--/.test(line)) {
		return endOf(lines, index, holdsCommentEnd);
	}
	return -1;
}

/**
 * @param {string[]} lines
 * @param {number} from
 * @param {(line: string) => boolean} closes
 * @returns {number} The first line from `from` that closes, else Infinity.
 */
function endOf(lines, from, closes) {
	const at = lines.findIndex((line, index) => index >= from && closes(line));
	return at === -1 ? Infinity : at;
}

/**
 * @param {string} line
 * @returns {boolean}
 */
function isFrontmatterEnd(line) {
	return line === '---';
}

/**
 * @param {string} line
 * @returns {boolean}
 */
function holdsCommentEnd(line) {
	return line.includes('-->');
}

/**
 * @param {string} opening The fence's opening run of backticks or tildes.
 * @returns {(line: string) => boolean} Whether a line closes that fence.
 */
function closesFence(opening) {
	return function closes(line) {
		const run = fenceRun(line);
		return (
			run !== undefined && run[0] === opening[0] && run.length >= opening.length
		);
	};
}

/**
 * @param {string} line
 * @returns {string | undefined} The run of three or more backticks or tildes
 *   the line opens with, after leading spaces and blockquote markers.
 */
function fenceRun(line) {
	return /^[ >]*(`{3,}|~{3,})/.exec(line)?.[1];
}

/**
 * @param {string} line A line outside every region.
 * @param {number} number
 * @returns {Entry | undefined} Undefined where the line holds no passage.
 */
function readProseLine(line, number) {
	const text = line.replace(/^(?: *> ?)+/, '');
	if (holdsNoPassage(text)) {
		return undefined;
	}
	const marker = /^ *(?:[-*+]|[0-9]+[.)]) /.exec(text);
	if (marker === null) {
		return { line: number, text, starts: false };
	}
	return { line: number, text: text.slice(marker[0].length), starts: true };
}

/**
 * @param {string} text A line with its blockquote markers dropped.
 * @returns {boolean}
 */
function holdsNoPassage(text) {
	return (
		text.trim() === '' ||
		/^#{1,6}(?: |$)/.test(text) ||
		text.startsWith('|') ||
		text.startsWith(':::') ||
		/^[-*_]( *[-*_]){2,}$/.test(text.trim())
	);
}

/**
 * @param {(Entry | undefined)[]} entries
 * @returns {Entry[][]} The passages, some of them empty.
 */
function assemblePassages(entries) {
	/** @type {Entry[][]} */
	const passages = [];
	/** @type {Entry[]} */
	let current = [];
	for (const entry of entries) {
		if (entry === undefined || entry.starts) {
			passages.push(current);
			current = [];
		}
		if (entry !== undefined) {
			current.push(entry);
		}
	}
	passages.push(current);
	return passages;
}

/**
 * @param {Entry[]} passage
 * @returns {Sentence[]}
 */
function passageSentences(passage) {
	const joined = passage.flatMap(spaceLine);
	const cells = collapseWhitespace(
		dropEmphasisMarkers(dropLinks(markCodeSpans(joined))),
	);
	if (cells.length === 0) {
		return [];
	}
	return splitSentences(cells).map(toSentence);
}

/**
 * @param {Entry} entry
 * @returns {Char[]} The line's characters behind a space, which the whitespace
 *   step drops where the line is first.
 */
function spaceLine(entry) {
	return Array.from(` ${entry.text}`, (ch) => ({ ch, line: entry.line }));
}

/**
 * @param {Char[]} cells
 * @returns {string}
 */
function spell(cells) {
	return cells.map((cell) => cell.ch).join('');
}

/**
 * @param {Char[]} chars
 * @returns {Cell[]} The characters, those in a code span marked.
 */
function markCodeSpans(chars) {
	const mask = chars.map((char) => (char.ch === '`' ? '`' : ' ')).join('');
	const runs = Array.from(mask.matchAll(/`+/g), (run) => ({
		start: run.index,
		size: run[0].length,
	}));
	const inCode = new Array(chars.length).fill(false);
	for (const [start, end] of findSpans(runs)) {
		inCode.fill(true, start, end);
	}
	return chars.map((char, index) => ({ ...char, code: inCode[index] }));
}

/**
 * @param {{ start: number, size: number }[]} runs Runs of backticks, in order.
 * @returns {[number, number][]} Where each code span starts and stops: a run
 *   and the next run of the same length, the runs between them skipped.
 */
function findSpans(runs) {
	if (runs.length === 0) {
		return [];
	}
	const [first, ...rest] = runs;
	const close = rest.findIndex((run) => run.size === first.size);
	if (close === -1) {
		return findSpans(rest);
	}
	return [
		[first.start, rest[close].start + rest[close].size],
		...findSpans(rest.slice(close + 1)),
	];
}

/**
 * @param {Cell[]} cells
 * @returns {Cell[]} Each inline link outside a code span read as its text.
 */
function dropLinks(cells) {
	/** @type {Cell[]} */
	const kept = [];
	let index = 0;
	while (index < cells.length) {
		const link = findLink(cells, index);
		if (link === undefined) {
			kept.push(cells[index]);
			index += 1;
		} else {
			kept.push(...cells.slice(index + 1, link.close));
			index = link.end;
		}
	}
	return kept;
}

/**
 * @param {Cell[]} cells
 * @param {number} start
 * @returns {{ close: number, end: number } | undefined} The link opening at
 *   `start`: where its text's `]` is and where the link ends.
 */
function findLink(cells, start) {
	if (cells[start].ch !== '[' || cells[start].code) {
		return undefined;
	}
	const offset = cells
		.slice(start + 1)
		.findIndex((cell) => cell.ch === ']' && !cell.code);
	if (offset === -1) {
		return undefined;
	}
	const close = start + 1 + offset;
	const target = /^\(([^\s)]*)(?: "[^"]*")?\)/.exec(
		spell(cells.slice(close + 1)),
	);
	if (target === null) {
		return undefined;
	}
	return { close, end: close + 1 + Array.from(target[0]).length };
}

/**
 * @param {Cell[]} cells
 * @returns {Cell[]} The cells without `*`, and without `_` that is not between
 *   two letters or digits, outside code spans.
 */
function dropEmphasisMarkers(cells) {
	return cells.filter((cell, at) => cell.code || !isMarker(cells, at));
}

/**
 * @param {Cell[]} cells
 * @param {number} at
 * @returns {boolean}
 */
function isMarker(cells, at) {
	if (cells[at].ch === '*') {
		return true;
	}
	return (
		cells[at].ch === '_' &&
		!(isLetterOrDigit(cells[at - 1]) && isLetterOrDigit(cells[at + 1]))
	);
}

/**
 * @param {Cell | undefined} cell
 * @returns {boolean}
 */
function isLetterOrDigit(cell) {
	return cell !== undefined && hasLetterOrDigit(cell.ch);
}

/**
 * @param {string} text
 * @returns {boolean} Whether it holds a letter or a digit.
 */
function hasLetterOrDigit(text) {
	return /[\p{L}\p{N}]/u.test(text);
}

/**
 * @param {Cell[]} cells
 * @returns {Cell[]} Each whitespace run made one space, none left at either end.
 */
function collapseWhitespace(cells) {
	/** @type {Cell[]} */
	const collapsed = [];
	let spaced = true;
	for (const cell of cells) {
		if (!/\s/.test(cell.ch)) {
			collapsed.push(cell);
			spaced = false;
		} else if (!spaced) {
			collapsed.push({ ...cell, ch: ' ' });
			spaced = true;
		}
	}
	return spaced ? collapsed.slice(0, -1) : collapsed;
}

/**
 * @param {Cell[]} cells A passage's cells, with no space at either end.
 * @returns {Cell[][]} The passage cut at each sentence end, the space after it
 *   left out.
 */
function splitSentences(cells) {
	/** @type {Cell[][]} */
	const pieces = [];
	let start = 0;
	for (let at = 0; at < cells.length; at += 1) {
		const end = sentenceEnd(cells, at);
		if (end !== undefined) {
			pieces.push(cells.slice(start, end));
			start = end + 1;
		}
	}
	pieces.push(cells.slice(start));
	return pieces;
}

/**
 * @param {Cell[]} cells
 * @param {number} at
 * @returns {number | undefined} Where a sentence ending at the mark `at` stops,
 *   closers included, or undefined where none ends there.
 */
function sentenceEnd(cells, at) {
	if (cells[at].code || !SENTENCE_MARKS.includes(cells[at].ch)) {
		return undefined;
	}
	let end = at + 1;
	while (cells[end] !== undefined && CLOSERS.includes(cells[end].ch)) {
		end += 1;
	}
	if (
		cells[end]?.ch !== ' ' ||
		!/[A-Z`(["'“‘]/.test(cells[end + 1].ch) ||
		isException(cells, at)
	) {
		return undefined;
	}
	return end;
}

/**
 * @param {Cell[]} cells
 * @param {number} at A mark outside a code span.
 * @returns {boolean} Whether it ends an abbreviation or a section number.
 */
function isException(cells, at) {
	const before = spell(cells.slice(0, at + 1));
	return (
		/(?:^|[ (])(?:e\.g|i\.e|vs|cf)\.$/.test(before) || /§ [0-9.]+$/.test(before)
	);
}

/**
 * @param {Cell[]} cells One sentence's cells, trimmed.
 * @returns {Sentence}
 */
function toSentence(cells) {
	return { line: cells[0].line, text: spell(cells), words: findWords(cells) };
}

/**
 * @param {Cell[]} cells
 * @returns {string[]} The parts split at spaces outside code spans that hold a
 *   code span, a letter or a digit.
 */
function findWords(cells) {
	const spaces = cells.flatMap((cell, at) =>
		cell.ch === ' ' && !cell.code ? [at] : [],
	);
	const bounds = [-1, ...spaces, cells.length];
	return bounds
		.slice(1)
		.map((end, at) => cells.slice(bounds[at] + 1, end))
		.filter(
			(part) => part.some((cell) => cell.code) || hasLetterOrDigit(spell(part)),
		)
		.map(spell);
}
