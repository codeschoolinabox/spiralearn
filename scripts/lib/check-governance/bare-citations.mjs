/**
 * The bare-citations check (scripts/README.md § Scope of each check): every
 * citation `findBareCitations` found on a changed line names a heading of the
 * file it cites.
 *
 * - **Names** — each heading of the cited file is first cut where a cited
 *   text would end: at its first `]`, `,`, `;`, `:`, `(`, `)`, `.` not between
 *   two digits, or `§`, and trimmed ("Phase 1: TDD Implementation" → "Phase
 *   1", "0.2. The twin — …" → "0.2", "4. Hand the swap…" → "4"); a heading cut
 *   to nothing names nothing. Then, in the cut heading and the cited text
 *   alike, backticks, `*` and `_` are stripped and each run of whitespace
 *   reads as one space, and the heading names the cited text when either
 *   starts with the other at a word boundary: the longer one's next character
 *   is not a letter or a digit (or they are equal). So "Phase 1 with its step
 *   9" is named by "Phase 1: TDD Implementation", "Governance rationale ›
 *   phase-0" by "Governance rationale", "Phase" not by "Phases", and "Phase 1"
 *   not by "Phase 10". Case counts.
 * - **Error** — `citedBy` is `'reference'` and the cited file is a corpus
 *   document (one of the parsed documents) — the citing file named
 *   explicitly included — and none of its headings names the cited text.
 * - **Advisory** — the cited file is undetermined (`citedPath` null); or it is
 *   the fallback (`citedBy: 'fallback'`), the sentence having named no file,
 *   and none of the citing file's headings names the cited text; or it is not
 *   a corpus document, so its headings are not read.
 *
 * Each finding carries the check `bare-citations`, the citation's path and
 * line, and a message naming the cited text, the cited file where there is
 * one, and what the author checks by hand. Findings keep the citations'
 * order; a citation whose heading exists raises none.
 *
 * @typedef {import('./types.mjs').BareCitation} BareCitation
 * @typedef {import('./types.mjs').ParsedDocument} ParsedDocument
 * @typedef {import('./types.mjs').Finding} Finding
 */

/**
 * @param {BareCitation[]} citations
 * @param {ParsedDocument[]} parsedDocs The whole corpus, parsed.
 * @returns {Finding[]}
 */
export default function checkBareCitations(citations, parsedDocs) {
	/** @type {Map<string, string[]>} */
	const headingsByPath = new Map(
		parsedDocs.map((doc) => [
			doc.path,
			doc.headings.map((heading) => heading.text),
		]),
	);
	return citations.flatMap((citation) =>
		judgeCitation(citation, headingsByPath),
	);
}

// A `.` ends a cited text unless it sits between two digits (`§ 0.2`).
const CITED_TEXT_END = /[\],;:()§]|(?<!\d)\.|\.(?!\d)/;
const OPENS_WITH_LETTER_OR_DIGIT = /^[\p{L}\p{N}]/u;

/**
 * @param {BareCitation} citation
 * @param {Map<string, string[]>} headingsByPath
 * @returns {Finding[]}
 */
function judgeCitation(citation, headingsByPath) {
	const { citedText, citedPath, citedBy } = citation;
	const cited = `bare citation "§ ${citedText}"`;

	if (citedPath === null) {
		return [
			finding(
				citation,
				'advisory',
				`${cited}: its sentence leaves the cited file undetermined — check by hand that the file it means has this heading`,
			),
		];
	}

	const headings = headingsByPath.get(citedPath);
	if (headings === undefined) {
		return [
			finding(
				citation,
				'advisory',
				`${cited} cites ${citedPath}, which is not a corpus document, so its headings are not read — check by hand that it has this heading`,
			),
		];
	}

	if (headings.some((heading) => isNamedByHeading(citedText, heading))) {
		return [];
	}

	if (citedBy === 'reference') {
		return [
			finding(
				citation,
				'error',
				`${cited} names no heading of ${citedPath} — check by hand which heading it means, and correct the cited text or the file its sentence names`,
			),
		];
	}
	return [
		finding(
			citation,
			'advisory',
			`${cited} names no heading of ${citedPath}, read as the cited file because its sentence names none — check by hand which file it cites and that the file has this heading`,
		),
	];
}

/**
 * @param {string} citedText
 * @param {string} heading
 * @returns {boolean}
 */
function isNamedByHeading(citedText, heading) {
	const name = cutWhereCitedTextEnds(heading);
	if (name === '') return false;

	const comparableName = normalizeForMatching(name);
	const comparableText = normalizeForMatching(citedText);
	return (
		startsWithAtWordBoundary(comparableText, comparableName) ||
		startsWithAtWordBoundary(comparableName, comparableText)
	);
}

/**
 * @param {string} heading
 * @returns {string}
 */
function cutWhereCitedTextEnds(heading) {
	const end = heading.search(CITED_TEXT_END);
	const kept = end === -1 ? heading : heading.slice(0, end);
	return kept.trim();
}

/**
 * @param {string} text
 * @returns {string}
 */
function normalizeForMatching(text) {
	return text.replace(/[`*_]/g, '').replace(/\s+/g, ' ');
}

/**
 * @param {string} text
 * @param {string} prefix
 * @returns {boolean}
 */
function startsWithAtWordBoundary(text, prefix) {
	const rest = text.slice(prefix.length);
	return text.startsWith(prefix) && !OPENS_WITH_LETTER_OR_DIGIT.test(rest);
}

/**
 * @param {BareCitation} citation
 * @param {Finding['severity']} severity
 * @param {string} message
 * @returns {Finding}
 */
function finding(citation, severity, message) {
	return {
		path: citation.path,
		line: citation.line,
		check: 'bare-citations',
		severity,
		message,
	};
}
