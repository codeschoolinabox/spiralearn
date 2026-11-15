/**
 * What a character of the source IS, relative to the tree read from it.
 *
 * @remarks
 * Three states, and they are genuinely three:
 *
 * - `'sexp'` — the reader accounted for this character: a leaf's own text, a
 *   branch's delimiters, or the whitespace that separates what it kept.
 * - `'inert'` — it lies outside every form: whitespace between top-level forms,
 *   a top-level comment, a top-level dropped prefix.
 * - `'dropped'` — it lies INSIDE a branch's span, so a branch owns it, and the
 *   reader kept nothing of it: an inner comment, a prefix with no datum.
 *
 * **Whitespace inherits its surroundings**: it is discarded only when what
 * stands on BOTH sides of it was discarded. A blank separating two kept sexps
 * is accounted for; the blanks inside a comment are not. That is what makes a
 * comment ONE run rather than a run with holes punched through it, and it is
 * why nine lenses do not each have to merge runs themselves. Measured:
 * `(a ; kept nothing\n b)` is **14 dropped and 0 inert** — the comment entire,
 * its own spaces included; the two blanks flanking it are `'sexp'`, each having
 * a kept leaf on one side. `(a b)` is **0 dropped**.
 *
 * ⚠ **`'dropped'` is not the complement of owned, and the three are not
 * disjoint sets of owners:** a dropped character's owner is the enclosing
 * branch, exactly as a bracket's is. `"(a ')"` gives index 3 to `$.0` and it is
 * still dropped. Ownership answers *whose span covers this?*; residue answers
 * *did the reader keep it?* Two questions, two channels — which is why this one
 * exists rather than being read off the other.
 *
 * It exists because four drawings made over the text each computed it for
 * themselves, which is the duplication this module is for. An inner comment was
 * invisible to every drawing before the third state had a name.
 */
type Residue = 'sexp' | 'inert' | 'dropped';

export default Residue;
