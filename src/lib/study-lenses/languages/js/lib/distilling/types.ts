/**
 * The distillation's contracts: one entry of a program's escape list, and
 * the bundle of parse artifacts a static consumer reads.
 *
 * @remarks
 * ⚠ **This file imports `acorn` and nothing else, and that is load-bearing
 * rather than incidental.** `language-levels/types.ts` re-exports these
 * declarations, so whatever this file imports becomes a type edge of the
 * language-level spine. An embody import here — for `NodePath`, for
 * `Facts`, for anything — would silently break that region's stated
 * invariant that no type edge runs from levels into embody — and **the
 * repo's existing subsystem-boundary zones do not reach this tier**: they
 * bar `<subsystem>/lib/**`, and this tier is not under a subsystem, which
 * is the very reason the leaf lives here. `nodePath` is a plain `string`
 * for this reason, not by accident.
 *
 * ⚠ **That is a gap in the current lint configuration, not an
 * impossibility.** An `import/no-restricted-paths` zone targeting this file
 * with `from: embody/**`, or a `no-restricted-imports` block keyed to it,
 * would enforce this mechanically — the machinery is already wired in
 * `eslint.config.mjs`. Until one exists, this paragraph is the enforcement.
 *
 * Library docs: ./README.md (the distil rule and the glossary) ·
 * ./DOCS.md (architecture).
 */

import type { Comment, Identifier, Program, Token } from 'acorn';

/**
 * One name the program uses that no program scope declares — one entry of
 * the scope resolution's escape list: the name, the referencing identifier
 * node, and that node's canonical dot-delimited path.
 *
 * @remarks
 * A level-blind fact with level-owned meaning: whether an unresolved name
 * is the realm's, the runtime's, or a violation is each consuming level's
 * own vocabulary ruling — this projection says only "no program scope
 * resolves this". The three fields carry one job each: `name` is the
 * ruling's datum, `node` the violation's anchor (offsets and node type,
 * borrowed — never frozen by a consumer), `nodePath` the canonical identity
 * a violation carries.
 */
export type UnresolvedReference = {
	readonly name: string;
	readonly node: Identifier;
	readonly nodePath: string;
};

/**
 * The parsed values a static consumer reads: the token stream, the
 * set-aside comments, the syntax tree, and the scope resolution's escape
 * list — the references no program scope resolves.
 *
 * @remarks
 * Values, never envelopes — this is not a slice of the embodiment's Facts
 * but this leaf's distillation of what the parse and scope-analysis stages
 * carry. All fields are present: the bundle is unconstructible unless every
 * stage it needs completed, so a consumer never holds a partial one and a
 * validator is never consulted about a program that did not parse or whose
 * scope analysis did not finish. The undetermined answer is the caller's,
 * produced without consulting anyone. The one scope analysis lives
 * upstream; nothing downstream derives scopes of its own.
 *
 * Published here and re-exported by `language-levels/types.ts`, so the
 * shape a level consumes and the shape this leaf produces are one contract
 * with one source.
 */
export type ParseFacts = {
	readonly tokens: ReadonlyArray<Token>;
	readonly comments: ReadonlyArray<Comment>;
	readonly ast: Program;
	readonly unresolvedReferences: ReadonlyArray<UnresolvedReference>;
};
