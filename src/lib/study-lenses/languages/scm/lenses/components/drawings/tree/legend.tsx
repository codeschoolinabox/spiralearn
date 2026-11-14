import type { CSSProperties, ReactElement, ReactNode } from 'react';
import React from 'react';

import './tree.css';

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
	return (
		<ul className="scm-tree-legend" aria-label="how to read the tree">
			<li>
				<Sample width={52} height={24}>
					<g className="node role-headed">
						<rect className="box" x={1} y={1} width={50} height={22} rx={5} />
						<text className="label" x={8} y={12}>
							define
						</text>
					</g>
				</Sample>
				{"a box is a form; the word on it is the form's head"}
			</li>
			<li>
				<Sample width={40} height={28}>
					<circle className="pip" cx={20} cy={4} r={2} />
					<path className="edge head" d="M20 6 L8 26" />
					<path className="edge" d="M20 6 L32 26" />
				</Sample>
				{'an edge means "element of"; the thick one goes to the head'}
			</li>
			<li>
				<Sample width={30} height={16}>
					<rect className="arity" x={2} y={2} width={26} height={12} rx={6} />
				</Sample>
				{"the pill counts the form's elements"}
			</li>
			<li>
				<Sample width={64} height={20}>
					<g className="node role-leaf k-integer">
						<text className="label" x={2} y={10}>
							42
						</text>
					</g>
					<g className="node role-leaf k-string">
						<text className="label" x={30} y={10}>
							{'"hi"'}
						</text>
					</g>
				</Sample>
				{"colour is the atom's kind"}
			</li>
			<li>
				<Sample width={52} height={20}>
					<g className="node role-leaf k-symbol special">
						<text className="label" x={2} y={10}>
							define
						</text>
					</g>
				</Sample>
				an <u>underline</u> is a special form
			</li>
			<li>
				<Sample width={60} height={40}>
					<g className="node role-headed">
						<rect className="box" x={1} y={1} width={36} height={16} rx={4} />
					</g>
					<g className="node role-headed" style={DEEPER}>
						<rect className="box" x={18} y={21} width={36} height={16} rx={4} />
					</g>
				</Sample>
				a deeper box sits on a greyer wash
			</li>
			<li>
				<Sample width={44} height={22}>
					<g className="node role-blank">
						<rect className="box" x={1} y={1} width={42} height={20} rx={4} />
					</g>
				</Sample>
				a dashed box is a blank to fill
			</li>
			<li>
				<Sample width={44} height={44}>
					<path className="edge ghost" d="M22 2 L22 20" />
					<g className="node role-ghost">
						<rect className="box" x={1} y={22} width={42} height={20} rx={4} />
					</g>
				</Sample>
				a dotted box on a dashed edge stands where something is missing
			</li>
			<li>
				<Sample width={104} height={22}>
					<g className="node mark-target">
						<rect className="box" x={1} y={1} width={20} height={20} rx={4} />
					</g>
					<g className="node mark-right">
						<rect className="box" x={27} y={1} width={20} height={20} rx={4} />
					</g>
					<g className="node mark-wrong">
						<rect className="box" x={53} y={1} width={20} height={20} rx={4} />
					</g>
					<g className="node mark-dim">
						<rect className="box" x={79} y={1} width={20} height={20} rx={4} />
					</g>
				</Sample>
				a filled box is marked: the target, right or wrong; a faded one is
				dimmed
			</li>
		</ul>
	);
}

type Wash = CSSProperties & { readonly '--d': number };

const DEEPER: Wash = { '--d': 3 };

function Sample({
	width,
	height,
	children,
}: {
	readonly width: number;
	readonly height: number;
	readonly children: ReactNode;
}): ReactElement {
	return (
		<svg className="scm-tree" width={width} height={height} aria-hidden="true">
			{children}
		</svg>
	);
}
