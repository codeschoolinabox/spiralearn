/**
 * The Babel transform (plugin name `stepperize` — both ancestors' own
 * field): capture-gated wraps per the resolved options, the unconditional
 * meta-control channel (counting, receiver caches, the return wrap, the
 * function-body try/finally, the top-level error wrap), synthetic
 * scope/branch/iteration events, the decline roster, and the constitutive
 * stamps (nodePath + loc + offsets from THIS parse).
 *
 * Adapts the klve tracer core by Kelley van Evert (jsviz.klve.nl) under
 * the repaired postures the module README § The transform contract binds.
 *
 * @param input - code + explicit sourceType + resolved options (+ optional
 *   namespace, `'__V__'` default).
 * @returns The instrumented text, the namespace it baked, the declines
 *   manifest, and the programStamp `createCollector` consumes.
 * @throws The typed instrument failure (parse/codegen with Babel's own
 *   position; the `with` refusal). Empty code is NOT a failure.
 */
// WHY the NAMED import (never the default): @babel/standalone's UMD marks
// exports.__esModule true while shipping NO default member [measured
// 2026-09-11: require('@babel/standalone') → {esModule:true, hasDefault:
// false}], so Vite's browser interop (`mod.__esModule ? mod.default :
// mod`) resolves a default import to UNDEFINED — while node ignores
// __esModule and hands the whole exports as default, which is why the
// node suite passes either way. Named imports bypass default-interop in
// both runtimes.
import { packages } from '@babel/standalone';

import freezeInPlace from '../../../../../lib/utils/freeze-in-place.js';

import deriveCapturePlan from './derive-capture-plan.js';
import mintNodePath from './mint-node-path.js';
import type {
	BakedSite,
	CapturePlan,
	InstrumentFailure,
	InstrumentInput,
	InstrumentedProgram,
	ProgramStamp,
	SourceLocation,
} from './types.js';

export default function instrument(
	input: InstrumentInput,
): InstrumentedProgram {
	const { code, sourceType, options, namespace = '__V__' } = input;

	// 1. Parse — the snippet's own goal, explicit, never inferred (klve-075).
	const file = parseOrRefuse(code, sourceType);

	// 2. Refuse `with` — statically un-instrumentable scope; a REFUSAL, not
	//    a decline, so it is absent from the manifest by construction.
	refuseWithStatements(file);

	// 3. Plan, then bake — one instrumenting pass consumes the plan's
	//    admissions (DOCS phase 3): every admitted site wraps IN PLACE in
	//    expression position (completion values preserved, the r8 in-place
	//    ethos), and the site table registers as the program's first body
	//    statement — the stamps ride BAKED IN THE TEXT, after any directive
	//    prologue (Babel prints program.directives ahead of the body).
	const plan = deriveCapturePlan(options);
	const sites = bakeStatementWraps(file, code, plan, namespace);
	if (sites.length > 0) {
		prependRegisterStatement(file, namespace, sites);
	}

	// 4. Generate — the text's own directive prologue rides through
	//    untouched (B4).
	const instrumentedCode = generateOrRefuse(file);

	return freezeInPlace({
		code: instrumentedCode,
		namespace,
		declines: [],
		programStamp: mintProgramStamp(code, file),
	});
}

type BabelFile = ReturnType<typeof packages.parser.parse>;

function parseOrRefuse(
	code: string,
	sourceType: 'script' | 'module',
): BabelFile {
	try {
		return packages.parser.parse(code, { sourceType });
	} catch (error) {
		throw buildFailure('parse', error);
	}
}

// WHY the hand-rolled walk: @babel/standalone@8's shipped types reach
// `packages.types` through an @babel/core re-export chain that does not
// resolve under this tsconfig (tsc: "'types' does not exist on typeof
// packages"; parser/generator resolve fine) — a small total walk over
// unknown beats an unsafe-any escape hatch into the unresolved surface.
// WHY the seen-set: raw parser output is acyclic (no parent links —
// measured), but a future pre-walk via @babel/traverse ATTACHES parent
// references; the guard is freeze-in-place's own precedent, so wiring the
// pre-walk in cannot turn this walk into an infinite recursion.
function refuseWithStatements(node: unknown, seen = new WeakSet()): void {
	if (typeof node !== 'object' || node === null || seen.has(node)) {
		return;
	}
	seen.add(node);
	const candidate = node as {
		readonly type?: unknown;
		readonly loc?: { readonly start?: { line: number; column: number } };
	};
	if (candidate.type === 'WithStatement') {
		throw buildFailure(
			'with-statement',
			new Error(
				'a `with` scope is statically un-instrumentable — the program is refused',
			),
			candidate.loc?.start,
		);
	}
	for (const value of Object.values(candidate)) {
		if (Array.isArray(value)) {
			for (const entry of value) {
				refuseWithStatements(entry, seen);
			}
		} else {
			refuseWithStatements(value, seen);
		}
	}
}

/**
 * The statements arm of the instrumenting pass: every top-level-body
 * ExpressionStatement gets its one decision from the plan — capture bakes
 * the `es` report, count-only bakes the `c` meta-control touch (a
 * gated-off point keeps its count touch, launch ruling 5) — as an
 * expression-position sequence wrap `(ns.member(i), (EXPR))`. Nested
 * statement positions join with their own feature increments
 * (conditionals, loops, functions).
 */
function bakeStatementWraps(
	file: BabelFile,
	code: string,
	plan: CapturePlan,
	namespace: string,
): readonly BakedSite[] {
	const sites: BakedSite[] = [];
	// WHY the unknown hop: Babel's Statement[] and the transform's loose
	// mutable-node view are deliberately unrelated types — the pass edits
	// its own parse structurally, not through Babel's typed builders.
	const body = file.program.body as unknown as MutableNode[];
	for (const [index, node] of body.entries()) {
		if (node['type'] !== 'ExpressionStatement') {
			continue;
		}
		const start = node['start'] as number;
		const end = node['end'] as number;
		const loc = node['loc'] as {
			start: { line: number; column: number };
			end: { line: number; column: number };
		};
		// eslint-disable-next-line functional/immutable-data -- the sites table accumulates during the transform's own single pass
		sites.push({
			nodePath: mintNodePath('$', 'body', index),
			type: 'ExpressionStatement',
			loc: {
				start: { line: loc.start.line, column: loc.start.column },
				end: { line: loc.end.line, column: loc.end.column },
			},
			start,
			end,
			source: code.slice(start, end),
		});
		const member =
			plan.statements.expressionStatement === 'capture' ? 'es' : 'c';
		// eslint-disable-next-line functional/immutable-data -- the wrap IS the transform: the parse is this pass's own working copy
		node['expression'] = {
			type: 'SequenceExpression',
			expressions: [
				buildProtocolCall(namespace, member, sites.length - 1),
				node['expression'],
			],
		};
	}
	return sites;
}

type MutableNode = Record<string, unknown>;

function buildProtocolCall(
	namespace: string,
	member: string,
	siteIndex: number,
): MutableNode {
	return {
		type: 'CallExpression',
		callee: {
			type: 'MemberExpression',
			computed: false,
			object: { type: 'Identifier', name: namespace },
			property: { type: 'Identifier', name: member },
		},
		arguments: [{ type: 'NumericLiteral', value: siteIndex }],
	};
}

/** The site table as the program's first BODY statement (directives print
 * ahead of it): `ns.register([[nodePath, type, start, end, l0, c0, l1,
 * c1, source], ...])` — positional tuples keep the instrumented text
 * compact; the collector re-expands. */
function prependRegisterStatement(
	file: BabelFile,
	namespace: string,
	sites: readonly BakedSite[],
): void {
	const tuples = sites.map((site) => ({
		type: 'ArrayExpression',
		elements: [
			{ type: 'StringLiteral', value: site.nodePath },
			{ type: 'StringLiteral', value: site.type },
			{ type: 'NumericLiteral', value: site.start },
			{ type: 'NumericLiteral', value: site.end },
			{ type: 'NumericLiteral', value: site.loc.start.line },
			{ type: 'NumericLiteral', value: site.loc.start.column },
			{ type: 'NumericLiteral', value: site.loc.end.line },
			{ type: 'NumericLiteral', value: site.loc.end.column },
			{ type: 'StringLiteral', value: site.source },
		],
	}));
	const registerStatement = {
		type: 'ExpressionStatement',
		expression: {
			type: 'CallExpression',
			callee: {
				type: 'MemberExpression',
				computed: false,
				object: { type: 'Identifier', name: namespace },
				property: { type: 'Identifier', name: 'register' },
			},
			arguments: [{ type: 'ArrayExpression', elements: tuples }],
		},
	};
	// eslint-disable-next-line functional/immutable-data -- the prologue insertion IS the transform, on its own working parse
	(file.program.body as unknown as MutableNode[]).unshift(registerStatement);
}

function generateOrRefuse(file: BabelFile): string {
	try {
		return packages.generator.default(file).code;
	} catch (error) {
		throw buildFailure('codegen', error);
	}
}

/** The whole-program stamp `createCollector` consumes to mint the anchor
 * family: whole-program loc (Babel's own, index legs stripped to the
 * wire-safe {line, column} pair), offsets [0, code.length], the source. */
function mintProgramStamp(code: string, file: BabelFile): ProgramStamp {
	const { loc } = file.program;
	const wireLoc: SourceLocation = loc
		? {
				start: { line: loc.start.line, column: loc.start.column },
				end: { line: loc.end.line, column: loc.end.column },
			}
		: { start: { line: 1, column: 0 }, end: { line: 1, column: 0 } };
	return { loc: wireLoc, start: 0, end: code.length, source: code };
}

/** The typed instrument failure as a thrown Error carrying the
 * InstrumentFailure members — Babel's own position when the raw error has
 * one, the refusing node's when passed explicitly. */
function buildFailure(
	reason: InstrumentFailure['reason'],
	rawError: unknown,
	position?: { readonly line: number; readonly column: number },
): Error & InstrumentFailure {
	const message =
		rawError instanceof Error ? rawError.message : String(rawError);
	const rawLoc =
		position ??
		(rawError as { loc?: { line?: number; column?: number } }).loc ??
		null;
	const loc =
		rawLoc &&
		typeof rawLoc.line === 'number' &&
		typeof rawLoc.column === 'number'
			? { line: rawLoc.line, column: rawLoc.column }
			: null;
	return Object.assign(new Error(message), {
		instrumentFailure: true as const,
		reason,
		loc,
	});
}
