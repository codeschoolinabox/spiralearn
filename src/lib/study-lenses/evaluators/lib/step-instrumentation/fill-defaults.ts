/**
 * @file Fills missing fields with the schema's defaults — the seam's second
 * stage. Transported from the semantics prepare/ pipeline's fill-defaults
 * (read-only lineage), with two knobs deliberately DROPPED as named
 * adaptations: the source's `removeAdditional: true` (this seam REFUSES
 * unknown keys, klve-082 — silent removal would eat the very violation
 * verify-options exists to name) and its `coerceTypes: true` (a wrong-typed
 * gate value refuses at validation; the seam never reinterprets input).
 *
 * The ajv instance is built per call rather than at module scope — nothing
 * executes at module load (this repo's file-anatomy rule; the source's
 * module-scope instance is its own region's shape, not transported).
 */

import Ajv from 'ajv';

import type { SchemaNode } from './types.js';

/**
 * @param options - The expanded options (may be partial).
 * @param schema - The schema carrying the defaults.
 * @returns A new object with every schema default applied — never mutates
 *   the input (the source's own guarantee, carried: the clone is the
 *   working copy).
 */
export default function fillDefaults(
	options: unknown,
	schema: SchemaNode,
): unknown {
	const input = options === null || options === undefined ? {} : options;
	const clone = structuredClone(input);

	const ajv = new Ajv({ useDefaults: true, allErrors: true, strict: false });
	const validate = ajv.compile(schema);
	// Validation errors are deliberately ignored here: this stage only
	// applies defaults; verify-options owns refusal and its wording.
	validate(clone);

	return clone;
}
