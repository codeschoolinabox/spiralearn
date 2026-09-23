/**
 * @file The JSON Schema for the widened options shape (draft-07): the
 * structural authority for the expanded form — every gate present with
 * `default: true` (klve-017: an empty options object is first-class, every
 * gate on), `additionalProperties: false` at every level (klve-082: unknown
 * keys refuse — never silently removed), `uniqueItems` on every filter list
 * (klve-082). The seam's stages walk this schema: expand-shorthand recurses
 * it, fill-defaults applies its defaults, verify-options validates against
 * it. Authored fresh from types.ts (the adopted 5-layer surface, widened);
 * the include/exclude mutual exclusion and the cross-field co-gates are
 * verify-options' — JSON Schema wording cannot meet the seam's authored
 * message contract.
 */

import freezeInPlace from '../../../../../lib/utils/freeze-in-place.js';

import type { SchemaNode } from './types.js';

const OPTIONS_SCHEMA: SchemaNode = freezeInPlace({
	type: 'object',
	additionalProperties: false,
	properties: {
		resolve: node({
			dependent: gate(),
			provenance: gate(),
			kinds: node({
				variable: gate(),
				literal: gate(),
				operator: gate(),
				shortCircuit: gate(),
				conditional: gate(),
				assignment: gate(),
				increment: gate(),
				property: gate(),
				call: gate(),
				template: gate(),
			}),
		}),
		expression: node({
			variables: node({ read: gate(), update: gate(), filter: filterNode() }),
			operators: node({
				arithmetic: gate(),
				addition: gate(),
				comparison: gate(),
				typeof: gate(),
				negation: node({ logical: gate(), bitwise: gate() }),
				bitwise: gate(),
				shortCircuiting: gate(),
				conditional: gate(),
				assignment: node({ simple: gate(), compound: gate() }),
				increment: node({ prefix: gate(), postfix: gate() }),
				in: gate(),
				void: gate(),
				comma: gate(),
				filter: filterNode(),
			}),
			literals: node({
				string: gate(),
				number: gate(),
				bigint: gate(),
				boolean: gate(),
				null: gate(),
				undefined: gate(),
				regex: gate(),
				array: gate(),
				object: gate(),
			}),
			templates: node({ begin: gate(), evaluation: gate(), end: gate() }),
			properties: node({
				dot: gate(),
				bracket: gate(),
				optionalChaining: gate(),
				filter: filterNode(),
			}),
			functions: node({ call: gate(), define: gate(), filter: filterNode() }),
			this: gate(),
		}),
		statements: node({
			variables: node({
				initialize: gate(),
				available: gate(),
				filter: filterNode(),
			}),
			expressionStatement: gate(),
			try: gate(),
			conditionals: node({ test: gate(), branch: gate() }),
			while: node({ test: gate(), iteration: gate() }),
			doWhile: node({ do: gate(), test: gate(), iteration: gate() }),
			for: node({
				setup: gate(),
				test: gate(),
				increment: gate(),
				iteration: gate(),
			}),
			forOf: node({ iteration: gate() }),
			return: gate(),
			break: gate(),
			continue: gate(),
			debugger: gate(),
		}),
		scopes: node({
			script: scopeGates(),
			block: scopeGates(),
			function: scopeGates(),
			catch: scopeGates(),
		}),
		errors: gate(),
		range: {
			type: 'object',
			additionalProperties: false,
			required: ['start', 'end'],
			properties: {
				start: rangePosition(),
				end: rangePosition(),
			},
		},
		data: node({ scopes: gate(), value: gate(), logs: gate(), dt: gate() }),
	},
});

export default OPTIONS_SCHEMA;

/** One boolean capture gate — on by default (klve-017). */
function gate(): SchemaNode {
	return { type: 'boolean', default: true };
}

/** One object level: unknown keys refused, present-by-default so its gate
 * defaults reach the resolved form even when the caller omits the level. */
function node(properties: Record<string, SchemaNode>): SchemaNode {
	return {
		type: 'object',
		additionalProperties: false,
		default: {},
		properties,
	};
}

/** The six scope-lifecycle gates one ScopeKind carries. */
function scopeGates(): SchemaNode {
	return node({
		create: gate(),
		enter: gate(),
		interrupt: gate(),
		completion: gate(),
		leave: gate(),
		declare: gate(),
	});
}

/** A per-layer name filter's RAW shape: include/exclude string lists,
 * duplicates refused (klve-082); the XOR is verify-options'. Defaults to {}
 * — normalization maps an absent/empty filter to mode 'none' (klve-080). */
function filterNode(): SchemaNode {
	return {
		type: 'object',
		additionalProperties: false,
		default: {},
		properties: {
			include: { type: 'array', items: { type: 'string' }, uniqueItems: true },
			exclude: { type: 'array', items: { type: 'string' }, uniqueItems: true },
		},
	};
}

/** A range endpoint: a bare line number, or a {line, column} position. */
function rangePosition(): SchemaNode {
	return {
		oneOf: [
			{ type: 'number' },
			{
				type: 'object',
				additionalProperties: false,
				required: ['line', 'column'],
				properties: {
					line: { type: 'number' },
					column: { type: 'number' },
				},
			},
		],
	};
}
