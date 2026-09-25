/**
 * The List phase's pure half (scripts/DOCS.md § Staged-format checker): git's
 * NUL-delimited raw listing of the hook index against the base tree becomes
 * changed paths. Renames are never paired by the listing, so each record is
 * one path. An absent side — all-zero mode and object name — becomes `null`.
 *
 * @typedef {import('./types.mjs').ChangedPath} ChangedPath
 * @typedef {import('./types.mjs').ListedSide} ListedSide
 */

/**
 * @param {string} raw The listing exactly as git wrote it: one
 *   `:<base mode> <index mode> <base object> <index object> <status>` header
 *   and one path per record, each ended by NUL.
 * @returns {ChangedPath[]} In listing order.
 * @throws {Error} On a record that does not have that shape — a truncated
 *   listing never reads as a shorter one.
 */
export default function parseChangedPaths(raw) {
	if (raw === '') return [];

	const fields = splitFields(raw);
	const records = pairRecords(fields);
	return records.map(toChangedPath);
}

// The status is a bare letter: the listing never pairs renames, so no
// similarity score follows it. Object names are not pinned to 40 characters,
// since a SHA-256 repository writes 64.
const HEADER = /^:([0-7]{6}) ([0-7]{6}) ([0-9a-f]+) ([0-9a-f]+) [A-Z]$/;

/**
 * @param {string} raw A non-empty listing.
 * @returns {string[]} Every NUL-ended field, headers and paths alternating.
 */
function splitFields(raw) {
	if (!raw.endsWith('\0')) {
		throw new Error('parseChangedPaths: the listing does not end with NUL');
	}
	return raw.slice(0, -1).split('\0');
}

/**
 * @param {string[]} fields
 * @returns {{ header: string, path: string }[]}
 */
function pairRecords(fields) {
	if (fields.length % 2 !== 0) {
		throw new Error('parseChangedPaths: a header has no path after it');
	}
	const records = [];
	for (let i = 0; i < fields.length; i += 2) {
		records.push({ header: fields[i], path: fields[i + 1] });
	}
	return records;
}

/**
 * @param {{ header: string, path: string }} record
 * @returns {ChangedPath}
 */
function toChangedPath({ header, path }) {
	const match = HEADER.exec(header);
	if (!match) {
		throw new Error(`parseChangedPaths: not a raw listing header: ${header}`);
	}
	const [, baseMode, indexMode, baseObject, indexObject] = match;
	return {
		path,
		base: toListedSide(baseMode, baseObject),
		index: toListedSide(indexMode, indexObject),
	};
}

/**
 * @param {string} mode
 * @param {string} objectId
 * @returns {ListedSide | null}
 */
function toListedSide(mode, objectId) {
	const isAbsent = /^0+$/.test(mode) && /^0+$/.test(objectId);
	return isAbsent ? null : { mode, objectId };
}
