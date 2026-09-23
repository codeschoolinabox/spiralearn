import type { Identifier } from 'acorn';

import deepFreezeExcept from '../../../../lib/utils/deep-freeze-except.js';
import type {
	EntwinedNode,
	Facts,
	ScopeReference,
} from '../../embodiments/js/types.js';

import type { ParseFacts, UnresolvedReference } from './types.js';

/**
 * Distil the parse facts a static consumer reads — from the embodiment's
 * parse and scope-analysis stages — or yield the undetermined signal when
 * the program did not parse or its scope analysis did not complete.
 *
 * @remarks
 * Values, never envelopes: the distillation projects the stage values (the
 * token stream, the set-aside comments, the syntax tree) and the scope
 * resolution's escape list — each unresolved reference as its name, its
 * identifier node, and that node's canonical path — and no stage envelope,
 * cause, account, or embody type crosses out. When the tokens, ast,
 * entwined, or environment stage failed there is nothing to distil — the
 * result is `null`, and what that means is the caller's to decide.
 * ⚠ A failed stage's **account** — the partial or recovered data embody's
 * failure grammar permits under the same `value` key — is never read: the
 * guard narrows on `ok` alone, because a recovered tree is not a parse.
 * Freeze-what-you-own: the bundle and its reference entries are frozen; the
 * carried values and the borrowed identifier nodes are the embodiment's,
 * left untouched.
 *
 * @param facts - The embodiment's fact slice for the settled snippet.
 * @returns The distilled parse facts, or `null` — the undetermined signal.
 */
export default function assembleParseFacts(facts: Facts): ParseFacts | null {
	// 1. A failed parse or scope-analysis stage: nothing to distil, and no
	// account is read.
	if (
		!facts.tokens.ok ||
		!facts.ast.ok ||
		!facts.entwined.ok ||
		!facts.environment.ok
	) {
		return null;
	}

	// 2. Unwrap the stage values — the bundle is owned here, the values stay
	// the embodiment's (freeze-what-you-own).
	const { tokens, comments } = facts.tokens.value;
	const ast = facts.ast.value;
	const { byOffset } = facts.entwined.value;

	// 3. Project the escape list: the references no program scope resolves,
	// read off the root scope's `through`.
	const unresolvedReferences = facts.environment.value.root.through.map(
		(reference) => projectReference(reference, byOffset),
	);

	return deepFreezeExcept(
		{ ast, comments, tokens, unresolvedReferences },
		new Set<object>([
			ast,
			comments,
			tokens,
			...unresolvedReferences.map((reference) => reference.node),
		]),
	);
}

/**
 * One through-reference as the escape-list entry. A through-reference's
 * identifier is an identifier node by construction (embody's projection
 * types it as the generic node, so the read narrows here); its path
 * resolves through the entwined graph — the deepest node at an identifier's
 * start offset is the identifier itself, since identifiers have no
 * children.
 */
function projectReference(
	reference: ScopeReference,
	byOffset: ReadonlyArray<EntwinedNode>,
): UnresolvedReference {
	const identifier = reference.identifier as Identifier;
	return {
		name: identifier.name,
		node: identifier,
		nodePath: byOffset[identifier.start].path,
	};
}
