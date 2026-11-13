import type LeafClass from '../../../../../lib/shapes/types/leaf-class.js';
import type Mark from '../../types/mark.js';

import type Relation from './relation.js';

/**
 * How one node of the tree drawing looks: its label, its role, its channels
 * and its emphasis.
 *
 * @remarks
 * One line per role. `leaf` — an atom, its label shortened to fit. `headed` — a
 * form whose head is a leaf: the box shows the head's lexeme, and the head is
 * also its first child, on the thick edge. `headless` — a form whose head is
 * not a leaf (a form is any bracketed sexp, so not every form has a lexeme to
 * show): the box shows ⟨ ⟩. `empty` — the empty list, `()`, in both shapes: the
 * empty branch under elements and the leaf `'()'` under cons take this one
 * role and label, in skeleton mode too, so the two pictures differ only in the
 * data. `blank` — a hidden node; a blanked branch has no children, and its
 * fill is the same for a leaf and a form. `ghost` — a mark on a `before` target, standing where something is
 * missing.
 *
 * `isHead` marks position 0 of a form, which takes the thick edge — carried
 * here because a ghost spliced in before it moves array index 0. `arity` is
 * the pill on a non-blank, non-empty branch, null elsewhere. `wash` is the
 * depth fill, rebased to 0 at the picture's root and capped. `lexical` sets the label's
 * hue and `special` its underline — never bold or italic, since every label is
 * painted in the face it was measured in; a box takes its head child's.
 * Both are null and false in skeleton mode, and where the head is blanked.
 * `hovered` and `selected` give the node's relation to the hovered and to the
 * selected node, null where it has none; a hovered or selected node outside the
 * picture relates to nothing in it.
 */
type TreeFace = {
	readonly label: string;
	readonly role: 'leaf' | 'headed' | 'headless' | 'empty' | 'blank' | 'ghost';
	readonly isHead: boolean;
	readonly arity: number | null;
	readonly wash: number;
	readonly lexical: LeafClass['lexical'] | null;
	readonly special: boolean;
	readonly mark: Mark | null;
	readonly hovered: Relation | null;
	readonly selected: Relation | null;
};

export default TreeFace;
