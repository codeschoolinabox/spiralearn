import sexpAt from '../../lib/shapes/sexp-at.js';
import type { SkimResult } from '../../lib/skimming/types.js';
import shortenLabel from '../components/drawings/shorten-label.js';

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
	skim: SkimResult,
	pointing: Pointing,
	skeleton: boolean,
): string {
	const lit = pointing.hovered ?? pointing.selected;
	if (lit === null) return describeProgram(skim);
	const node = sexpAt(skim.tree, lit);
	if (node === undefined) return describeProgram(skim);

	const where = describeStart(skim, lit);
	if (typeof node === 'string') return `A leaf${where}`;
	if (node.length === 0) return `An empty list${where}`;

	const parts = `A form of ${node.length} ${node.length === 1 ? 'part' : 'parts'}`;
	const head = node[0];
	const named =
		!skeleton && typeof head === 'string'
			? `, headed by “${shortenLabel(head, HEAD_CAP)}”`
			: '';
	return `${parts}${named}${where}`;
}

// The tree face's head cap, held here so nothing imports the face.
const HEAD_CAP = 14;

function describeProgram(skim: SkimResult): string {
	const count = skim.tree.length;
	if (count === 0) return 'Nothing to draw: the program is empty';
	return `The whole program: ${count} ${count === 1 ? 'part' : 'parts'}`;
}

function describeStart(skim: SkimResult, path: string): string {
	const span = skim.spans[path];
	return span === undefined
		? ''
		: `, starting on line ${span.startPosition.line}`;
}
