/**
 * The List phase's pure half (scripts/DOCS.md § Staged-format checker): git's
 * NUL-delimited raw listing of the hook index against the base tree becomes
 * changed paths. Renames are never paired by the listing, so each record is
 * one path. An absent side — all-zero mode and object name — becomes `null`.
 *
 * @typedef {import('./types.mjs').ChangedPath} ChangedPath
 */

/**
 * @param {string} _raw The listing exactly as git wrote it: one
 *   `:<base mode> <index mode> <base object> <index object> <status>` header
 *   and one path per record, each ended by NUL.
 * @returns {ChangedPath[]} In listing order.
 * @throws {Error} On a record that does not have that shape — a truncated
 *   listing never reads as a shorter one.
 */
export default function parseChangedPaths(_raw) {
	throw new Error('parseChangedPaths: not implemented');
}
