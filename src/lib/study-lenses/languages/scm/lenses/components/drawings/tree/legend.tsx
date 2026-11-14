import type { ReactElement } from 'react';

/**
 * Say how to read the tree drawing: boxes and the head edge, the arity pill,
 * hue, underline and the depth wash, the dashed blank, the dotted ghost on its
 * dashed edge, and the marks.
 *
 * @remarks
 * A `<ul class="scm-tree-legend">` labelled "how to read the tree"
 * (`aria-label`), one `<li>` per line, in this order, each a small sample of
 * the picture — an `<svg class="scm-tree">`, `aria-hidden="true"` — and then
 * its text, exactly:
 *
 * | #   | text                                                                        | the sample draws                                                         |
 * | --- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
 * | 1   | "a box is a form; the word on it is the form's head"                        | `g.node.role-headed > rect.box`                                          |
 * | 2   | `an edge means "element of"; the thick one goes to the head`                | `circle.pip`, `path.edge.head`, `path.edge` (not `.head`)                |
 * | 3   | "the pill counts the form's elements"                                       | `rect.arity`                                                             |
 * | 4   | "colour is the atom's kind"                                                 | `g.node.role-leaf.k-integer > text.label`, `g.node.role-leaf.k-string > text.label` |
 * | 5   | "an underline is a special form" — _underline_ itself in a `<u>`            | `g.node.role-leaf.k-symbol.special > text.label`                         |
 * | 6   | "a deeper box sits on a greyer wash"                                        | two `g.node.role-headed > rect.box`, the second `g` with `style="--d: 3"` |
 * | 7   | "a dashed box is a blank to fill"                                           | `g.node.role-blank > rect.box`                                           |
 * | 8   | "a dotted box on a dashed edge stands where something is missing"           | `path.edge.ghost`, `g.node.role-ghost > rect.box`                        |
 * | 9   | "a filled box is marked: the target, right or wrong; a faded one is dimmed" | `g.node.mark-target`, `g.node.mark-right`, `g.node.mark-wrong`, `g.node.mark-dim`, each `> rect.box` |
 *
 * **The classes are derived from a node's face (`./types/tree-face.ts`), so
 * the tree drawing emits the same ones:** every node is a `g.node` with
 * `role-<role>`; a leaf's hue is `k-<lexical>`, its underline `special` — two
 * classes, as `LeafClass` keeps the two channels apart, so `define` is the
 * symbol hue underlined; a mark is `mark-<mark>`; the depth wash is the `g`'s
 * `--d` (its `wash`); a box is `rect.box`, a label `text.label`, the pill
 * `rect.arity`, an edge `path.edge` with `head` to the head and `ghost` to a
 * ghost — from the edge, not a face. A node's relation to the hovered and to
 * the selected node is `hovered-<relation>` and `selected-<relation>` on its
 * `g`, none where it has none; an edge between kin of a pointed-at node is
 * `lit`; the `svg` is `has-active` while anything is pointed at. The legend
 * draws none of these four, but `./tree.css` paints them for the picture:
 * kin emphasised, lit edges, the rest dimmed. The marks `target`, `right` and
 * `wrong` fill their box with their tint — the target filled too, never
 * dashed, so it is not the blank — and `dim` fades its node.
 *
 * The samples' paint is `./tree.css`, which this file imports — the one sheet
 * the tree drawing paints with too (`./DOCS.md` § Execution phases, Paint).
 * Every rule in it sits under `.scm-tree` or `.scm-tree-legend` and it has no
 * at-rules: dark mode comes from the page's variables. Each of `--line`,
 * `--lit-line` and `--lit-bg` it reads carries a fallback, so it draws on a
 * page that sets none. It gives no label a weight or a slant — no
 * `font-weight`, no `font-style`, no weight or slant in a `font` shorthand —
 * and the legend's own text takes neither, nor `<b>`, `<strong>`, `<i>` or
 * `<em>` (`./README.md` § The three channels).
 *
 * Stated limits: the legend takes no props, so it reads the full picture — in
 * skeleton mode lines 1 and 4 do not hold (no word, no colour); the bracket
 * pair ⟨ ⟩ of a headless form and the empty list `()` have no line; the
 * hover's fading of everything but the hovered node's kin is not a line,
 * since it answers the learner's own pointer. Lines 1–3 are transported from
 * the prototype bench's `Legend`, and 4–7 from its closing sentence, split one
 * fact a line; 8 and 9 are new. The bench's `k-special-form` class, which
 * fused the two channels, is not carried.
 *
 * @remarks No property tests: UI component.
 *
 * @remarks No Stryker: UI component.
 */
export default function Legend(): ReactElement {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
