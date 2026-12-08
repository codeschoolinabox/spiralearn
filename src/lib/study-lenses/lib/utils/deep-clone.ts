/**
 * Deep clone utility. Handles nested objects, arrays, and special types
 * while detecting circular references.
 *
 * Functions (including async functions and class constructors) are returned
 * as-is — the same function identity, no copy. All other non-primitive types
 * (Date, RegExp, Array, Set, Map, plain objects) are deeply cloned into
 * new references.
 *
 * Every non-function object reached twice without a cycle (shared, not
 * circular) is cloned each time, so its copies are distinct references; a
 * function stays the one reference. So an object shared at k nested levels,
 * each reaching it twice, is copied 2^k times. Only an object met again on its own path —
 * a true cycle — is replaced by the string `'[Circular Reference]'`.
 *
 * @param value - The value to clone
 * @param visited - Internal cycle guard, the objects on the current path; do
 *   not pass externally
 * @returns A deep copy of the input value. Functions are the same
 *   identity; all other structures are new references.
 */
export default function deepClone<T>(
	value: T,
	visited = new WeakSet<object>(),
): T {
	if (value === null) {
		return value;
	}

	if (typeof value === 'function') {
		return value;
	}

	// Primitives clone as-is
	if (typeof value !== 'object') {
		return value;
	}

	// Date and RegExp hold no children, so they are cloned before the cycle guard
	if (value instanceof Date) {
		return new Date(value) as T;
	}

	if (value instanceof RegExp) {
		return new RegExp(value.source, value.flags) as T;
	}

	// Only the current path is tracked: a value already on it is a cycle; a
	// value met again on another path is shared, and cloned again
	if (visited.has(value)) {
		return '[Circular Reference]' as T;
	}

	visited.add(value);
	const cloned = cloneContainer(value, visited);
	visited.delete(value);
	return cloned;
}

/**
 * Clones an Array, Set, Map or plain object one level, recursing into
 * `deepClone` for each child.
 *
 * @param value - The container to clone
 * @param visited - The objects on the current path, `value` among them
 * @returns A new container of the same kind, its children deep copies
 */
function cloneContainer<T extends object>(
	value: T,
	visited: WeakSet<object>,
): T {
	// Handle Arrays
	if (Array.isArray(value)) {
		// eslint-disable-next-line @typescript-eslint/no-unsafe-return -- Generic utility pattern
		return value.map((item) => deepClone(item, visited)) as T;
	}

	// Handle Set — construct from mapped spread
	if (value instanceof Set) {
		return new Set(
			// eslint-disable-next-line @typescript-eslint/no-unsafe-return -- Generic utility pattern
			Array.from(value).map((item) => deepClone(item, visited)),
		) as T;
	}

	// Handle Map — construct from mapped entries
	if (value instanceof Map) {
		return new Map(
			Array.from(value.entries()).map(([k, v]) => [
				deepClone(k, visited),
				deepClone(v, visited),
			]),
		) as T;
	}

	// Handle plain objects — construct via Object.fromEntries
	const valueObject = value as Record<string, unknown>;
	const stringEntries = Object.keys(valueObject)
		.filter((key) => Object.prototype.hasOwnProperty.call(valueObject, key))
		.map((key) => [key, deepClone(valueObject[key], visited)] as const);

	const symbolEntries = Object.getOwnPropertySymbols(value as object).map(
		(sym) =>
			[
				Symbol.keyFor(sym) ?? sym.toString(),
				deepClone((value as Record<symbol, unknown>)[sym], visited),
			] as const,
	);

	return Object.fromEntries([...stringEntries, ...symbolEntries]) as T;
}
