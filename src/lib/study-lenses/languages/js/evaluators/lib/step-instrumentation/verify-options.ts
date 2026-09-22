/**
 * @file The seam's refusal stage: schema validation with AUTHORED messages,
 * then the cross-field checks JSON Schema cannot express. Runs on the
 * FILLED form (after expand + fill), so a co-gate violation is refused
 * whether the caller wrote both sides or a default supplied one. Absorbs
 * the transported validate-config's ajv wiring (the semantics prepare/
 * lineage) with this module's wording: ajv's stock messages name none of
 * the seam's ruled vocabulary (unknown keys, unique names), so every
 * refusal is re-worded here — the message IS part of the seam contract.
 *
 * Cross-field checks, each with its ruling: per-list include/exclude
 * mutual exclusion (klve-014); the template begin/evaluation/end co-gate
 * (the invariant is the adopted schema's own comment; the throw-vs-coerce
 * mechanism is this seam's); `data.value: false` with the resolve layer
 * enabled (a value-less resolve is content-free); `expression: false` with
 * `resolve.dependent: true` (co-gated resolves with no expressions is a
 * trace of nothing).
 */

import Ajv, { type ErrorObject } from 'ajv';

import type { SchemaNode } from './types.js';

/**
 * @param filled - The expanded, defaults-filled options.
 * @param schema - The schema the structural pass validates against.
 * @returns Nothing — a clean pass is silence.
 * @throws A plain `Error` with the seam's authored wording on the first
 *   violated rule (schema violations are collected and thrown together).
 */
export default function verifyOptions(
	filled: unknown,
	schema: SchemaNode,
): void {
	refuseSchemaViolations(filled, schema);
	const options = filled as FilledOptions;
	refuseDoubleSidedFilters(options);
	refuseTemplateSubEventWithoutBegin(options);
	refuseValuelessResolve(options);
	refuseDependentWithoutExpressions(options);
}

/** The filled form's loosely-typed view — the schema is the structural
 * authority; this alias only names the walks below. */
type FilledOptions = Readonly<Record<string, unknown>>;

function refuseSchemaViolations(filled: unknown, schema: SchemaNode): void {
	const ajv = new Ajv({ allErrors: true, strict: false });
	const validate = ajv.compile(schema);
	if (validate(filled) || !validate.errors) {
		return;
	}
	const worded = validate.errors.map((error) => wordViolation(error));
	throw new Error(`invalid options: ${worded.join('; ')}`);
}

/** ajv error → the seam's authored wording. */
function wordViolation(error: ErrorObject): string {
	const path = error.instancePath.replaceAll('/', '.').replace(/^\./, '');
	const at = path === '' ? 'the options root' : `"${path}"`;
	if (error.keyword === 'additionalProperties') {
		const key = (error.params as { additionalProperty: string })
			.additionalProperty;
		return `unknown key "${key}" at ${at}`;
	}
	if (error.keyword === 'uniqueItems') {
		return `names at ${at} must be unique`;
	}
	if (error.keyword === 'type') {
		const expected = (error.params as { type: string }).type;
		return `invalid value at ${at} — expected ${expected}`;
	}
	if (error.keyword === 'oneOf') {
		return `invalid value at ${at} — expected a line number or { line, column }`;
	}
	return `${at}: ${error.message ?? 'invalid'}`;
}

/** klve-014: include XOR exclude per list; an empty list does not count as
 * provided (klve-080), so empty-plus-exclude is legal. */
function refuseDoubleSidedFilters(options: FilledOptions): void {
	for (const [address, filter] of listFilterAddresses(options)) {
		const { include, exclude } = filter;
		const hasInclude = Array.isArray(include) && include.length > 0;
		const hasExclude = Array.isArray(exclude) && exclude.length > 0;
		if (hasInclude && hasExclude) {
			throw new Error(
				`include and exclude are mutually exclusive on one filter (at "${address}")`,
			);
		}
	}
}

/** The five filter addresses the options surface carries — the same five
 * ResidualOptions names (types.ts). */
function listFilterAddresses(
	options: FilledOptions,
): readonly (readonly [string, Readonly<Record<string, unknown>>])[] {
	const addresses = [
		'expression.variables.filter',
		'expression.operators.filter',
		'expression.properties.filter',
		'expression.functions.filter',
		'statements.variables.filter',
	];
	return addresses.flatMap((address) => readFilterAt(options, address));
}

/** One address's [address, filter] pair, or nothing when absent. */
function readFilterAt(
	options: FilledOptions,
	address: string,
): readonly (readonly [string, Readonly<Record<string, unknown>>])[] {
	const filter = readPath(options, address);
	return typeof filter === 'object' && filter !== null
		? [[address, filter as Readonly<Record<string, unknown>>] as const]
		: [];
}

/** The full co-gate invariant, from the adopted schema's own comment
 * ("the prepare pipeline forces begin ON whenever evaluation or end is
 * ON" — options.schema.json in the semantics lineage): evaluation AND end
 * events both carry a REQUIRED beginStep. The source coerces; this seam
 * REFUSES — the mechanism is this module's, the invariant transported. */
function refuseTemplateSubEventWithoutBegin(options: FilledOptions): void {
	const templates = readPath(options, 'expression.templates');
	if (typeof templates !== 'object' || templates === null) {
		return;
	}
	const gates = templates as Readonly<Record<string, unknown>>;
	const subEventOn = gates['evaluation'] === true || gates['end'] === true;
	if (subEventOn && gates['begin'] !== true) {
		throw new Error(
			'templates.evaluation and templates.end require templates.begin — both sub-events carry a required beginStep (the adopted co-gate invariant)',
		);
	}
}

/** A value-less resolve is content-free: the split puts the produced value
 * nowhere else, so data.value off refuses while any resolve leg can fire —
 * the ten kinds arms, PLUS the two widened legs with no kinds toggle
 * (`this`/`define` resolves are co-gated by their expression gates, the
 * README's named asymmetry). Refusing on those two under dependent:false
 * may over-refuse an already-incoherent-smelling config — the safe side of
 * the seam's nothing-downstream-re-validates promise; the tracer unit's
 * semantics can relax it with a ruling. */
function refuseValuelessResolve(options: FilledOptions): void {
	if (readPath(options, 'data.value') !== false) {
		return;
	}
	const kinds = readPath(options, 'resolve.kinds');
	const anyKindOn =
		typeof kinds === 'object' && kinds !== null
			? Object.values(kinds).includes(true)
			: false;
	const anyWidenedLegOn =
		readPath(options, 'expression.this') === true ||
		readPath(options, 'expression.functions.define') === true;
	if (anyKindOn || anyWidenedLegOn) {
		throw new Error(
			'data.value: false with the resolve layer enabled is refused — a value-less resolve is content-free',
		);
	}
}

/** Co-gated resolves with no expressions is a trace of nothing. */
function refuseDependentWithoutExpressions(options: FilledOptions): void {
	if (readPath(options, 'resolve.dependent') !== true) {
		return;
	}
	const { expression } = options;
	if (typeof expression !== 'object' || expression === null) {
		return;
	}
	if (!hasAnyTrueLeaf(expression as Readonly<Record<string, unknown>>)) {
		throw new Error(
			'expression: false with resolve.dependent: true is refused — dependent resolves need expression events to ride',
		);
	}
}

function hasAnyTrueLeaf(tree: Readonly<Record<string, unknown>>): boolean {
	return Object.values(tree).some((value) => isOrContainsTrue(value));
}

function isOrContainsTrue(value: unknown): boolean {
	if (value === true) {
		return true;
	}
	if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
		return hasAnyTrueLeaf(value as Readonly<Record<string, unknown>>);
	}
	return false;
}

function readPath(options: FilledOptions, dottedPath: string): unknown {
	let node: unknown = options;
	for (const key of dottedPath.split('.')) {
		if (typeof node !== 'object' || node === null) {
			return undefined;
		}
		node = (node as Readonly<Record<string, unknown>>)[key];
	}
	return node;
}
