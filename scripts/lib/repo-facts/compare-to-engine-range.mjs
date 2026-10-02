/**
 * Where a version falls against a package.json `engines` range (the
 * README's `engines range` glossary entry). Reads `^X.Y.Z` (X at least 1),
 * `>=X.Y.Z` and `||` unions of them — a whole range or none of it — and a
 * version `X.Y.Z`; a leading `v` and surrounding whitespace on the version are
 * ignored. Any other range or
 * version form, a prerelease included, is `unparsed`, never a verdict.
 *
 * @param {string} version A version as `node --version` or `npm --version` prints it.
 * @param {string} range The engines range, e.g. `^22.18.0 || >=24.11.0`.
 * @returns {'within' | 'outside' | 'unparsed'}
 */
export default function compareToEngineRange(version, range) {
	throw new Error(`not implemented: ${version} ${range}`);
}
