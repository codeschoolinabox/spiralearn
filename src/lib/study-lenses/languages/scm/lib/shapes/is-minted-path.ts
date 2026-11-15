/**
 * Whether a string is a path `walkSexps` mints: `$` and one or more steps,
 * each a `.` and an index with no leading zero.
 *
 * @remarks
 * `'$.0'` and `'$.10.2'` are minted; `'$'`, `'$.'`, `'$.0.'`, `'$.00'`,
 * `'$.-1'`, `'0.0'` and `' $.0'` are not. A minted path may still name no
 * node in a given tree — that is `sexpAt`'s question, not this one's.
 *
 * Pure; never throws, whatever string it is handed.
 */
export default function isMintedPath(path: string): boolean {
	return /^\$(?:\.(?:0|[1-9]\d*))+$/.test(path);
}
