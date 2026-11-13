import type LEVEL_KEYS from './level-keys.js';
import type SchemeLevel from './types/scheme-level.js';

/**
 * Build the level a key names: its label, its validate over the program's
 * demands, and its reference.
 *
 * @remarks
 * **Rank and label.** A level's rank is its key's index in `LEVEL_KEYS`. Its
 * label is `L`, the rank, a space, and the key's text after its first `-`:
 * `l1-procedures` → `L1 procedures`.
 *
 * **Validate.** `validate(facts)` collects the program's demands with
 * `collectDemands` and keeps, in their order, each whose admitting level ranks
 * above this level's, or is `null`. Each kept demand becomes a violation with
 * the demand's `feature`, `path` and `admittingLevel`, the span `facts.byPath`
 * gives that path, and a message. A kept demand whose path `facts.byPath` has
 * no span for throws an `Error` whose message contains that path: the facts
 * did not come from one read. The list of violations — empty where no demand
 * is kept — and each violation are frozen.
 *
 * **The message.** The feature is written in backticks where it is a name (it
 * holds no space) and as it is where it is a structure (it does): `` `set!` ``,
 * `a body of several expressions`. Then:
 * - admitted at some level: `<feature> is not admitted at <this label>; it is
 *   admitted from <the admitting level's label>.` — for example
 *   ``"`set!` is not admitted at L1 procedures; it is admitted from L3 state."``
 * - admitted at none: `<feature> is admitted at no level.` — for example
 *   ``"`display` is admitted at no level."``
 *
 * **The reference.** `docs.reference` is markdown made from the ladder. Its
 * first line is `## ` and the label. Then a blank line and, at rank 0,
 * `Admits:`, or above it, `Admits what <the label one rank below> admits, and:`.
 * Then a blank line and one line for each kind among `keyword`, `primitive`,
 * `structure`, in that order, that has a row whose level is this one:
 * `- keywords: `, `- primitives: ` or `- structures: `, followed by those rows'
 * features in the ladder's order, joined by `, `, each written as in a
 * message. Lines are joined by a newline, with none at the end. For example,
 * L0's reference is:
 *
 * ```markdown
 * ## L0 arithmetic
 *
 * Admits:
 *
 * - primitives: `+`, `-`, `*`, `/`, `<`, `=`, `>`
 * ```
 *
 * The level and its `docs` are frozen. Building a level never throws for a key
 * of `LEVEL_KEYS`.
 *
 * Properties: the levels nest — for any program, every violation at a level is
 * also a violation at each level below it, by feature and path; at the highest
 * level, L5 metacircular, the violations are exactly the demands no level
 * admits.
 */
export default function makeLevel(
	_key: (typeof LEVEL_KEYS)[number],
): SchemeLevel {
	throw new Error('not implemented');
}
