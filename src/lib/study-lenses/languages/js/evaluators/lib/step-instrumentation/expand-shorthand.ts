/**
 * @file Expands boolean shorthand to the full object structure, recursively
 * — the seam's first stage. Transported from the semantics tracer's LIVE
 * prepare/ pipeline (`src/lib/embody--deprecated/lib/evaluating/trace/semantics/
 * prepare/expand-shorthand.ts`, read-only lineage; the recursive expander
 * whose recursion into user-provided objects applies shorthand at every
 * nesting level), adapted to this module's SchemaNode walker type.
 *
 * A boolean where the schema expects an object expands to the full nested
 * structure with every boolean leaf set to that value; sub-objects recurse.
 * Non-boolean, non-object properties (the filter lists) are omitted when
 * expanding a boolean — fill-defaults applies their schema defaults in the
 * next stage.
 */

import type { SchemaNode } from './types.js';

/**
 * @param options - The raw options (boolean shorthand at any nesting level).
 * @param schema - The schema node the expansion walks.
 * @returns A new options object with shorthand expanded — never mutates
 *   the input.
 */
export default function expandShorthand(
	options: unknown,
	schema: SchemaNode,
): unknown {
	if (options === null || options === undefined) {
		return {};
	}
	if (typeof options !== 'object') {
		return options;
	}

	const schemaProperties = schema.properties ?? {};
	const entries = Object.entries(options as Record<string, unknown>);

	const expandedEntries = entries.map((entry) =>
		expandEntry(entry, schemaProperties),
	);

	return Object.fromEntries(expandedEntries);
}

/** Expands one [key, value] entry when the schema knows the key. */
function expandEntry(
	entry: readonly [string, unknown],
	schemaProperties: Readonly<Record<string, SchemaNode>>,
): readonly [string, unknown] {
	const [key, value] = entry;
	const fieldSchema = schemaProperties[key];
	if (!fieldSchema) {
		return entry;
	}
	return [key, expandValue(value, fieldSchema)];
}

/** Expands one value against its field schema, by value and schema type. */
function expandValue(value: unknown, fieldSchema: SchemaNode): unknown {
	if (typeof value === 'boolean' && fieldSchema.type === 'object') {
		return expandBooleanRecursive(value, fieldSchema);
	}

	if (
		typeof value === 'object' &&
		value !== null &&
		!Array.isArray(value) &&
		fieldSchema.type === 'object'
	) {
		return expandShorthand(value, fieldSchema);
	}

	return value;
}

/**
 * Expands a boolean to the full nested structure: every boolean leaf gets
 * the value; sub-objects recurse with the same value; array-typed and other
 * scalar properties are omitted (fill-defaults owns their defaults).
 */
function expandBooleanRecursive(
	value: boolean,
	schema: SchemaNode,
): Record<string, unknown> {
	const properties = schema.properties ?? {};
	const result: Record<string, unknown> = {};

	for (const [key, propertySchema] of Object.entries(properties)) {
		if (propertySchema.type === 'boolean') {
			// eslint-disable-next-line functional/immutable-data -- building the fresh expansion object in place, the transported shape
			result[key] = value;
		} else if (propertySchema.type === 'object') {
			// eslint-disable-next-line functional/immutable-data -- building the fresh expansion object in place, the transported shape
			result[key] = expandBooleanRecursive(value, propertySchema);
		}
	}

	return result;
}
