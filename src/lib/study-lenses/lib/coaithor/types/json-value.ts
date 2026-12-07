/**
 * A value JSON can carry: what a context section's content may be besides a
 * string. Plain data only — no `Map`, `Set`, `Date` or function.
 */
type JsonValue =
	| string
	| number
	| boolean
	| null
	| readonly JsonValue[]
	| { readonly [key: string]: JsonValue };

export default JsonValue;
