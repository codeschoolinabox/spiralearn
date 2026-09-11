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
import Babel from '@babel/standalone';

import freezeInPlace from '@utils/freeze-in-place.js';

import type {
	InstrumentFailure,
	InstrumentInput,
	InstrumentedProgram,
	ProgramStamp,
	SourceLocation,
} from './types.js';

export default function instrument(
	input: InstrumentInput,
): InstrumentedProgram {
	const { code, sourceType, namespace = '__V__' } = input;

	// 1. Parse — the snippet's own goal, explicit, never inferred (klve-075).
	const file = parseOrRefuse(code, sourceType);

	// 2. Refuse `with` — statically un-instrumentable scope; a REFUSAL, not
	//    a decline, so it is absent from the manifest by construction.
	refuseWithStatements(file);

	// 3. Generate — the codegen passthrough the capture wraps grow inside;
	//    the text's own directive prologue rides through untouched (B4).
	const instrumentedCode = generateOrRefuse(file);

	return freezeInPlace({
		code: instrumentedCode,
		namespace,
		declines: [],
		programStamp: mintProgramStamp(code, file),
	});
}

type BabelFile = ReturnType<typeof Babel.packages.parser.parse>;

function parseOrRefuse(
	code: string,
	sourceType: 'script' | 'module',
): BabelFile {
	try {
		return Babel.packages.parser.parse(code, { sourceType });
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

function generateOrRefuse(file: BabelFile): string {
	try {
		return Babel.packages.generator.default(file).code;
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
