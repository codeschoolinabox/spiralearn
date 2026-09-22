/**
 * The deterministic nodePath grammar over the Babel parse — the adopted
 * path spelling (`$.body.0.test.left`): a keyed child extends its parent
 * with the key; an array child adds the index. Stable across identical
 * programs; the transform mints paths during its own walk, so every stamp
 * is a product of THIS parse (README § nodePath and the stamp).
 *
 * @param parentPath - The parent node's path (`'$'` at the Program root).
 * @param key - The AST key the child hangs on.
 * @param index - The array index when the key holds a list.
 * @returns The child's path string.
 */
export default function mintNodePath(
	parentPath: string,
	key: string,
	index?: number,
): string {
	return index === undefined
		? `${parentPath}.${key}`
		: `${parentPath}.${key}.${String(index)}`;
}
