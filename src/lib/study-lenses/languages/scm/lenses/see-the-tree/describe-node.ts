import type { SkimResult } from '../../lib/skimming/types.js';

import type Pointing from './types/pointing.js';

/**
 * The status line: what the lit node is, or, with none, how much program is
 * showing — never a lexeme while shape only is on.
 *
 * @remarks
 * The lit node is `pointing.hovered`, else `pointing.selected`; `focus` is not
 * read. When there is none, or its path names no sexp of `skim.tree`
 * (`sexpAt` misses), the line is the whole program's:
 *
 * - no top-level form (an empty source, or only comments and space):
 *   `Nothing to draw: the program is empty`;
 * - otherwise `The whole program: N part` for one and `… N parts` for more,
 *   `N` the number of top-level parts, forms and leaves (`skim.tree.length`),
 *   as digits.
 *
 * Otherwise the line names the lit node, then where it starts:
 *
 * 1. a leaf: `A leaf`;
 * 2. a form with no elements: `An empty list`;
 * 3. a form of `N` elements: `A form of 1 part` or `A form of N parts`, `N` as
 *    digits; and when shape only is off (`skeleton` false) and its first
 *    element is a leaf, `, headed by “H”`, `H` that leaf through
 *    `shortenLabel` at the tree face's head cap, 14 — so `“”` hold no more
 *    than 14 characters and control whitespace shows as glyphs;
 * 4. then, when `skim.spans` holds the lit node's span,
 *    `, starting on line L`, `L` its `startPosition.line` as digits; with no
 *    span, nothing more.
 *
 * So the line never holds a path, an offset or a column, and with `skeleton`
 * true it holds no lexeme at all; a leaf's own text is never quoted — the
 * source pane lights it. Text, never markup: a quoted head is the source as the
 * learner typed it.
 *
 * Pure: the skim and the pointing are only read.
 */
export default function describeNode(
	_skim: SkimResult,
	_pointing: Pointing,
	_skeleton: boolean,
): string {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
