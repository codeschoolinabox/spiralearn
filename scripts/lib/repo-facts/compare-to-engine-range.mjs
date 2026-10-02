/**
 * Where a version falls against a package.json `engines` range (the
 * README's `engines range` glossary entry). Reads `^X.Y.Z` (X at least 1),
 * `>=X.Y.Z` and `||` unions of them — a whole range or none of it — and a
 * version `X.Y.Z`; a leading `v` and surrounding whitespace on the version are
 * ignored. Any other range or version form, a prerelease included, is
 * `unparsed`, never a verdict.
 *
 * @param {string} version A version as `node --version` or `npm --version` prints it.
 * @param {string} range The engines range, e.g. `^22.18.0 || >=24.11.0`.
 * @returns {'within' | 'outside' | 'unparsed'}
 */
export default function compareToEngineRange(version, range) {
	const placed = readVersion(version);
	const alternatives = range.split('||').map(readAlternative);
	const knownAlternatives = alternatives.filter((alt) => alt !== null);
	if (placed === null || knownAlternatives.length !== alternatives.length) {
		return 'unparsed';
	}

	const isWithin = knownAlternatives.some((alt) =>
		isWithinAlternative(placed, alt),
	);
	return isWithin ? 'within' : 'outside';
}

const VERSION = /^v?(\d+)\.(\d+)\.(\d+)$/;
const ALTERNATIVE = /^(\^|>=)(\d+)\.(\d+)\.(\d+)$/;

/**
 * @param {string} text
 * @returns {number[] | null} [major, minor, patch]
 */
function readVersion(text) {
	const match = VERSION.exec(text.trim());
	return match ? match.slice(1, 4).map(Number) : null;
}

/**
 * @param {string} text
 * @returns {{ operator: string, floor: number[] } | null}
 */
function readAlternative(text) {
	const match = ALTERNATIVE.exec(text.trim());
	if (!match) return null;
	const floor = match.slice(2, 5).map(Number);
	if (match[1] === '^' && floor[0] === 0) return null;
	return { operator: match[1], floor };
}

/**
 * @param {number[]} version
 * @param {{ operator: string, floor: number[] }} alternative
 * @returns {boolean}
 */
function isWithinAlternative(version, { operator, floor }) {
	const isAtOrAboveFloor = compareParts(version, floor) >= 0;
	if (operator === '>=') return isAtOrAboveFloor;
	return isAtOrAboveFloor && version[0] === floor[0];
}

/**
 * @param {number[]} left
 * @param {number[]} right
 * @returns {number} negative, zero or positive, as left sorts against right
 */
function compareParts(left, right) {
	const differing = left.findIndex((part, index) => part !== right[index]);
	return differing === -1 ? 0 : left[differing] - right[differing];
}
