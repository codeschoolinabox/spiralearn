/**
 * @file Freeze utility — `deepFreezeExcept`.
 *
 * | Operation          | When to use                                              | Behavior                          |
 * | ------------------ | -------------------------------------------------------- | --------------------------------- |
 * | `deepFreezeExcept` | A graph we own that reaches foreign objects we must skip | Freezes in place, except a skip-set |
 *
 * Like `deepFreezeInPlace` (a cycle-guarded `Object.values` walk), but it also
 * skips every object in an `except` set — never freezing it and never recursing
 * into it. Used to freeze an owned plain-object graph that reaches a few foreign
 * references it must not touch (a lens ref owned by another module, a
 * process-global singleton the walk borrowed). Frozen data is plain objects and
 * arrays only (DEV.md § 13 — `Object.freeze` cannot make a `Map`/`Set`
 * immutable), so there is no `Map`/`Set` special-casing here. `RegExp`
 * instances are skipped like functions are: freezing one breaks its primary
 * operation (`.exec`/`.test` on a `/g` or `/y` regex must write `lastIndex`).
 */

/**
 * Deep-freezes `value` and everything it owns **in place**, skipping every
 * object in `except`.
 *
 * Walks arrays and own enumerable object properties (via `Object.values`)
 * with an explicit work-stack, not call-stack recursion — freeze depth would
 * otherwise be linear in the graph's longest reference chain (a token stream
 * chained through `next` links tens of thousands of objects) and overflow.
 * Cycles are handled — an object already met in this call is skipped. The
 * input reference is returned directly, so identity is preserved
 * (`deepFreezeExcept(obj, s) === obj`).
 *
 * Skipped, never frozen and never walked into:
 * - any object in `except` — foreign objects the caller does not own;
 * - any object in `record` — what an earlier call froze (below);
 * - functions — returned by identity (they are `typeof 'function'`, not
 *   `'object'`);
 * - `RegExp` instances — engine-stateful: a frozen `/g`/`/y` regex throws on
 *   use because matching writes `lastIndex`.
 *
 * `record` rules:
 * - A call adds to `record` only once its walk ends without throwing, and only
 *   when `except` is empty; it then adds every object it froze. A call that
 *   throws, or has a non-empty `except`, adds nothing — but still skips what
 *   `record` already holds.
 * - So a recorded object is one whose whole reachable graph was frozen when it
 *   was recorded, functions and `RegExp`s aside.
 * - A recorded object, the root included, is returned unread and is not frozen
 *   by this call. The record is trusted: nothing checks `Object.isFrozen`, and
 *   an object frozen some other way but not recorded is still walked.
 * - `record` and `except` are checked before anything reads the object (a
 *   revoked Proxy throws on `instanceof`).
 * - Stated limits: a skipped getter or Proxy is not re-read; each call reads
 *   its graph as it is during that call.
 * - Without a `record`, each call starts with an empty one of its own.
 *
 * `Object.freeze` throws on a non-empty typed array: the call then throws,
 * leaving part of the graph frozen and `record` unchanged.
 *
 * Never use on caller-provided data — this mutates (freezes) in place.
 *
 * @param value - The value to freeze in place
 * @param except - Objects to skip: never frozen, never walked into
 * @param record - What earlier calls recorded: the objects a call froze, once it
 *   ended without throwing and with an empty `except`; pass one across calls to
 *   skip them. A `WeakSet`, so a long-lived record keeps no object alive
 * @returns The same reference, now deeply frozen except for `except`
 */
export default function deepFreezeExcept<T>(
	value: T,
	except: ReadonlySet<object> = new Set(),
	record: WeakSet<object> = new WeakSet(),
): Readonly<T> {
	if (value === null || typeof value !== 'object') {
		return value as Readonly<T>;
	}

	const seen = new Set<object>();
	const remaining: object[] = [value as object];
	while (remaining.length > 0) {
		const current = remaining.pop();
		if (
			current === undefined ||
			except.has(current) ||
			record.has(current) ||
			seen.has(current)
		) {
			continue;
		}
		if (current instanceof RegExp) {
			continue;
		}

		seen.add(current);
		Object.freeze(current);

		const propertyValues: ReadonlyArray<unknown> = Object.values(current);
		for (const propertyValue of propertyValues) {
			if (propertyValue !== null && typeof propertyValue === 'object') {
				remaining.push(propertyValue);
			}
		}
	}

	if (except.size === 0) {
		for (const object of seen) {
			record.add(object);
		}
	}

	return value as Readonly<T>;
}
