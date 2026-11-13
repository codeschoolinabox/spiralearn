import type { TokenKind } from '../../lib/lexing/types.js';

/**
 * What a leaf is — two orthogonal channels, kept apart because they answer to
 * different authorities.
 *
 * @remarks
 * ⚠ **Fused into one flat union, these lose information:** a leaf reported as a
 * special form no longer says that it is also a symbol, so a drawing colouring
 * by lexical class while separately marking special forms cannot do both.
 * Splitting them is free now and a nine-lens change later.
 *
 * - `lexical` is the lexer's own answer, passed through unchanged and untyped
 *   down. Authoritative; cannot drift.
 * - `special` is an EDITORIAL judgement and position-sensitive: true only for a
 *   leaf in head position whose text is on this module's short, visible list.
 *   The lexer calls `define` a plain symbol and is right to — whether a symbol is
 *   a keyword is a question about a dialect, not about characters.
 *
 * A third channel, depth shading, is structural and comes from the index rather
 * than from here.
 */
type LeafClass = {
	readonly lexical: TokenKind;
	readonly special: boolean;
};

export default LeafClass;
