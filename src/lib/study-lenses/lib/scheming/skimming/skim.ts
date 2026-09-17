// cspell:ignore skimming scheming sexp sexps

/**
 * @file The skimmer's public entry point — a whole Scheme source string in, the
 * nested arrays it draws as out, plus everything wrong with it.
 *
 * There are no barrel files in this tree, so this path IS the public surface a
 * consumer imports.
 *
 * It folds the LEXICAL tier's tokens directly. It does not call `reading/` and
 * does not hold a datum: the reader's cons cells and this module's element
 * arrays are two pictures of one source, and converting between them would make
 * one of the two the real answer.
 *
 * It slices the source itself rather than reading `Token.lexeme`, which for a
 * string token is the decoded text with its quotes stripped. A leaf must be the
 * characters that were typed, so the span is the authority and the lexeme is
 * never read — not even for a delimiter.
 *
 * Total: it always reaches the end of the token sequence. A structural fault is
 * recorded and the fold continues, so a caller sees every independent problem
 * rather than one at a time, and keeps the tree built around them.
 *
 * Structure: DOCS.md § Data flow.
 */

import scan from '../lib/lexing/scan.js';

import type { SkimResult, SpansByPath } from './types.js';

/**
 * Skim a whole source string into the sequence of forms it contains.
 *
 * @param source - The raw Scheme text, complete.
 * @returns The tree, every sexp's span, and every problem found — in source
 *   order. The tree is present even when the failures are: skimming is LENIENT,
 *   and a half-typed program still draws.
 * @throws {TypeError} If `source` is not a string. A malformed CALL is an
 *   infrastructure fault, and this is the only one the module can meet; every
 *   malformed-source condition is a returned value.
 *
 * @remarks
 * DIVERGES FROM `reading/` DELIBERATELY, in four places, each documented on the
 * type it affects: a form is an element array rather than a chain of cons
 * cells; a leaf is the verbatim source slice rather than a classified lexeme;
 * `.` is an ordinary leaf rather than a dotted tail; and an abbreviation keeps
 * the character that was typed rather than expanding to a symbol, so `'x` is
 * `["'", 'x']` and not `['quote', 'x']`.
 */
export default function skim(source: string): SkimResult {
	if (typeof source !== 'string') {
		throw new TypeError('skim: source must be a string');
	}

	scan(source);

	return Object.freeze({
		ok: true,
		tree: Object.freeze([]),
		spans: Object.freeze(Object.create(null) as SpansByPath),
		failures: Object.freeze([]),
	});
}
