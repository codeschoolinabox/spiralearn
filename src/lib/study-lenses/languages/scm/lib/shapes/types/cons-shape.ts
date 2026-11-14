import type { ConsSequence, ConsSpansByPath } from '../../skimming/types.js';

/**
 * The same source as CONS CELLS — SICP's own diagram.
 *
 * @remarks
 * A second shape, not a replacement: the element tree stays what every other
 * drawing reads. The cons reader is a separate entry point beside the element
 * one, folding the same tokens a second time, so neither is derived from the
 * other **where a source exists**. A tree nobody typed has only the derived
 * route, and there it is exact — an element array cannot express an improper
 * tail, so every list it describes is proper.
 *
 * WHY IT IS WORTH A SECOND SHAPE — the dotted tail:
 *
 * ```text
 * (1 2 3)    → ["1",["2",["3",null]]]   proper; the last cdr is the empty list
 * (1 2 . 3)  → ["1",["2","3"]]          IMPROPER; the last cdr is an atom
 * ```
 *
 * In the element grammar the second is `['1','2','.','3']` — the dot is an
 * ordinary leaf and the structure is a convention, not a shape. Only here is it
 * a shape.
 *
 * TWO HAZARDS, both real:
 *
 * 1. A cons path steps by CONS SLOT (0 = car, 1 = cdr); a sexp path steps by
 *    element index. Same syntax, different meaning — but `ConsPath` is BRANDED,
 *    so the compiler refuses the mix-up that `skimming/types.ts` warns neither
 *    path can detect at runtime. **The structural crossings carry the brand**:
 *    one mints a `ConsPath`, the other accepts only
 *    one, so a crossing's output cannot reach an element-grammar consumer by
 *    accident. ⚠ It guards one direction only — upstream measured that
 *    `sexpSpans[consPath]` compiles clean — and it does not reach the
 *    span-matching crossing, which works over a re-shaped cons tree in element
 *    terms on both sides by construction.
 * 2. Hover and selection are keyed on `SexpPath`, and a pair has no element
 *    index. The link is `crossPath`'s (`../cross-path.ts`): span and node
 *    class, and a match must cross back. In `'x` the cons pair and the element
 *    leaf both span `[1,2)`; the round trip alone keeps the pair from lighting
 *    the leaf (`../LOSS-LEDGER.md`, the quoted-atom row).
 */
type ConsShape = {
	readonly tree: ConsSequence;
	readonly spans: ConsSpansByPath;
	readonly ok: boolean;
};

export default ConsShape;
