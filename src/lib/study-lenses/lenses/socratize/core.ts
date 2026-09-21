/**
 * The pure core of the `socratize` lens — the gate, the configuration
 * factory, and the phases the surface is a rendering of.
 *
 * @remarks Per the region's two-layer module convention, `core.ts`
 * imports no React. Tests run in vitest without jsdom (see
 * `./tests/core.test.ts`).
 */

import type {
	Embodiment,
	Facts,
} from '../../languages/js/embodiments/js/types.js';
import type {
	CodeQuestion,
	QuestionRegister,
} from '../../languages/js/lib/questioning/socratizing/types.js';
import type { InputElement } from '../../languages/js/lib/scanning/types.js';
import type { LensConfig } from '../types.js';

import type {
	PositionedQuestion,
	ShownRungs,
	SocraticModel,
	SocraticPartition,
} from './types.js';

/**
 * Whether this lens can serve the embodiment: the syntax tree stands, the
 * scope environment succeeded, and the tokens stage published its element
 * sequence.
 *
 * Four boolean reads. The first two are what the engine needs — it refuses
 * on exactly those two stages, in that order — and the last two are what
 * the surface needs, because the pickable program is drawn from the
 * published tiling and there is nothing to draw it out of without one.
 *
 * ⚠ **The third read is redundant and is written out on purpose.** The AST
 * derivation short-circuits on a failed tokens stage, so the first conjunct
 * cannot hold while the third fails. A failed tokens stage still publishes
 * an element sequence, but a **bounded** one — the source cut at the
 * account's own extent — so a gate reading the sequence alone would admit
 * that prefix by its own terms and be correct only through an implication
 * living in another module. A gate the kind contract calls cheap can afford
 * one redundant boolean; an unstated cross-module implication is a defect
 * nobody can see.
 *
 * ⚠ **This is not the family envelope's `serves`, and must not become it**
 * (AR-1, 2026-09-11). The envelope's agreement is evidence, not authority:
 * lenses consume their engine directly, and `serves` was given a name
 * distinct from `applicability` precisely so a questioner is not
 * structurally assignable into embody's gateable roster. Alignment is kept
 * by a test, not by a dependency — and the alignment is **partial by
 * design**, since the last two conjuncts are the surface's and the engine
 * would serve without them.
 *
 * **The four declines do not all mean the same thing.** The tokens and AST
 * stages fail when a program does not lex or does not parse, which is a
 * property of the learner's program and a beginner's commonest failure. A
 * failed scope environment and an absent element sequence are embody's own
 * machinery reporting a defect at its own site.
 *
 * Stays pure: no logging, no side effect. The decline is silent, because
 * the gate is this lens's whole refusal channel — a lens that cannot serve
 * is never offered, so there is no component to draw a notice in.
 */
function applicability(_facts: Facts): boolean {
	throw new Error('socratize applicability: not implemented');
}

/**
 * Resolves the socratize lens's configuration: the one knob filled, an
 * unrecognized value resolved to the staged ladder, and every unfamiliar
 * key preserved.
 *
 * **One rule, not two.** The kind contract requires a *complete*
 * configuration, so the knob is written unconditionally — absent resolves
 * to the staged ladder, an unrecognized value resolves to it as well, and a
 * recognized value is itself. `undefined` reaches the first clause because
 * an override key present with `undefined` is treated as absent; `null` is
 * a value and reaches the second.
 *
 * ⚠ **The spread order is the inverse of `../spellme/`'s, and the
 * difference is load-bearing.** That factory writes its defaults first and
 * spreads the overrides last, because it refuses a bad value rather than
 * resolving one. Here a bad knob arriving inside the overrides would win
 * that spread and defeat the resolution, so the resolved knob is written
 * **after** the unfamiliar keys. An implementer pattern-matching the
 * sibling ships the bug.
 *
 * Drops `undefined`-valued keys **before** the spread, so an explicitly
 * undefined unfamiliar key cannot shadow anything; and clones rather than
 * freezing in place, so a caller's overrides object is not frozen as a side
 * effect of asking for a configuration.
 *
 * Unknown **keys** pass through unchanged, per the kind's open-shape
 * contract. It is the unknown **value** of the declared key that is
 * resolved.
 */
function config(_overrides: Partial<LensConfig> = {}): LensConfig {
	throw new Error('socratize config: not implemented');
}

/**
 * The single seam to the engine: ask it about this embodiment, narrow the
 * answer, and return the questions it had to say.
 *
 * Returns the model **as the engine ordered it** — nothing filtered,
 * nothing dropped, nothing re-sorted. The engine's own configuration is not
 * forwarded: pruning categories or question kinds per cohort is a different
 * knob from the runtime disclosure this lens owns, and it is named as a
 * future direction rather than wired.
 *
 * The report an analyzer's throw produces alongside a successful result is
 * received and deliberately not surfaced: an analyzer defect is the
 * engine's own machinery reporting at its own site, not a fact about the
 * learner's program.
 *
 * Called behind `applicability`, so the refusal arm is unreachable.
 * Applicability has already required both stages the engine reads, but its
 * narrowing does not cross this function boundary, so the refusal is
 * re-checked and a refusal **throws** rather than carrying a dead branch no
 * test can reach — `../scanme/`'s precedent for the same situation.
 *
 * ⚠ Takes the whole `Embodiment` where `applicability` takes the `Facts`.
 * The asymmetry is forced by the two contracts: the kind gates over facts
 * alone, and the engine's entry reads an embodiment.
 *
 * @throws TypeError when the engine refuses — a state the gate excludes.
 */
function readModel(_embodiment: Embodiment): SocraticModel {
	throw new Error('socratize readModel: not implemented');
}

/**
 * Reads the published element tiling the program is drawn from: one named
 * element per span, covering the whole source with no gaps, no overlaps and
 * nothing of zero width.
 *
 * A **read**, not a derivation. The scanning leaf owns the tiling and its
 * vocabulary, the embodiment publishes the result, and this function reads
 * the published member. Deriving a partition here would mean inventing a
 * second answer to a question the region has already answered, and
 * inventing it badly: a token-derived one would cover tokens and not the
 * whitespace between them, so presses in the gaps would land nowhere.
 *
 * **The pieces exist to produce an offset, and nothing more.** Questions
 * are node-anchored and nest, so no flat tiling of the text can be the same
 * population — but no anchor boundary falls strictly inside an element, so
 * every offset within one element has an identical containment set and
 * element-granularity offsets are lossless.
 *
 * Lives in the pure layer rather than in the render because the surface's
 * whole pick path stands on it; a render-local narrow would put the read
 * where no core test can reach it.
 *
 * Behind the gate, and re-checking for the same reason `readModel` does.
 *
 * @throws TypeError when the tokens stage published no element sequence —
 *   a state the gate excludes. The class is the scanning leaf's own for an
 *   absent input: an absent member is a wrong-**kind** case.
 */
function readElements(_facts: Facts): ReadonlyArray<InputElement> {
	throw new Error('socratize readElements: not implemented');
}

/**
 * Splits the model into the questions no single element can carry and the
 * questions reachable by picking inside their anchor.
 *
 * The discriminant is the string the engine sets on a whole-program
 * question. ⚠ **It is a convention, not an invariant** — a program analyzer
 * may return a question with any node type it likes, and nothing enforces
 * the mark. The split is sound over today's catalog, which is all any
 * measurement can say.
 *
 * ⚠ **The tempting alternative is REJECTED**: "its anchor spans about the
 * whole source" is wrong, because a question about a statement that happens
 * to *be* the whole program spans the whole source too. The
 * generation-time mark separates the two populations where a span heuristic
 * cannot, and a size threshold promoting large-but-not-whole anchors to the
 * shelf would reintroduce exactly the heuristic the mark exists to avoid.
 *
 * ⚠ **Each entry keeps the position its question held in the model.** Not
 * the questions alone. Revealed depth keys on the model index while a walk
 * over one side counts positions within that side; if this returned bare
 * arrays the two would diverge silently and a walk would escalate the wrong
 * card. The program-level questions do not sit at the front of the model,
 * so the offset between the two numbers is neither zero nor constant.
 *
 * Named for what it splits, not for what it splits on: *scope* in this
 * package means the scope environment, and this function reads none of it.
 */
function partitionModel(_model: SocraticModel): SocraticPartition {
	throw new Error('socratize partitionModel: not implemented');
}

/**
 * Resolves one source offset to every element-scoped question whose anchor
 * contains it, innermost first.
 *
 * **Containment is half-open** — an offset exactly on a span's end belongs
 * to the enclosing span, not to that one.
 *
 * **Innermost first**: descending start, ties broken by ascending end, and
 * the model index as the final tiebreak so the order is total and stable.
 * The learner pressed a character, not the loop containing it, so the
 * question about the character comes first.
 *
 * ⚠ **The model's own order is the opposite.** The engine sorts ascending
 * start, tie-broken by ascending end, so the outermost span comes first
 * there. A surface showing resolved questions in model order would open on
 * the most general question every time. This is a real re-ordering, and the
 * final tiebreak is not decoration: questions sharing an anchor exactly are
 * ordinary, so without it the strip's order would depend on the sort's
 * stability.
 *
 * Returns empty where the offset lies outside every anchor. **How often that
 * happens is a property of the learner's program, not an edge case**: an
 * element resolves nothing when the construct enclosing it carries no
 * question, so a statement the catalog covers has every one of its characters
 * live, and a statement it does not covers only the sub-expressions that are.
 * Measured, it ranges from none of a program's elements to most of them.
 * **Build the empty result as an ordinary path, not as a corner.**
 *
 * ⚠ **One behavioural property of this function is a property of the
 * surface rather than of one call, and is easy to miss: consecutive
 * elements within one statement resolve the identical set.** It is the
 * largest single fact about how this lens behaves, it is pure, and it needs
 * no DOM — so it belongs in the core suite as a settled expectation rather
 * than only in the sandbox observations.
 *
 * Named for what it returns. ⚠ Deliberately **not** `itemsAt`: the family
 * parent calls such a unit an *item*, and this lens reverses that locally
 * and on purpose, calling it a **question** throughout. Re-importing the
 * parent's word into this module's code would undo the reversal in the one
 * place it would be permanent.
 */
function questionsAt(
	_elementScoped: ReadonlyArray<PositionedQuestion>,
	_offset: number,
): ReadonlyArray<PositionedQuestion> {
	throw new Error('socratize questionsAt: not implemented');
}

/**
 * The distinct rungs a question actually carries, sorted into ladder order:
 * open, then pointed, then comparative.
 *
 * **This is the one place this lens re-orders something the engine gave
 * it**, and it is deliberate. A quarter of the catalog does not emit the
 * rungs in ladder order, so array order cannot be rendered as if it were —
 * and a few questions carry no open rung at all, so the lowest present rung
 * is sometimes pointed or comparative.
 *
 * So the rule this function exists to enforce is: **the first rung shown is
 * the lowest _present_ rung, which is usually open and is not always open.**
 *
 * Distinct, because one prompt array may name a rung more than once. ⚠ No
 * question in today's catalog does; the clause is a contract about what a
 * question may carry rather than a report about what one does.
 */
function presentRungs(
	_question: CodeQuestion,
): ReadonlyArray<QuestionRegister> {
	throw new Error('socratize presentRungs: not implemented');
}

/**
 * What one card draws of its question's ladder at a given revealed depth,
 * and whether anything remains to escalate to.
 *
 * The depth counts rungs, not positions: `1` draws the lowest present rung
 * alone, which is the arrival state of every card. It is **capped at the
 * rungs the question carries**, so a depth past the end draws them all and
 * offers nothing further rather than drawing nothing.
 *
 * **The depth is optional, and that is where the revealed depths' absent-key
 * default lives.** A card with no entry in the map is a card at one rung;
 * the map's lookup answers `undefined`, and the default is applied here so
 * that every card's arrival state is pinned by a core test rather than by a
 * fallback written at draw time.
 *
 * ⚠ **`canEscalate` answers to the rungs alone.** Two of the reveal
 * control's three absence conditions are decided here — fully revealed, and
 * a question carrying a single rung. The third is the immediate disclosure
 * mode, and **v1 does not implement it**: that mode has no render path, so a
 * card under it falls through to the staged ladder and keeps its control.
 * A parameter for the mode here would build what § Configuration says is
 * unbuilt (human ruling 2026-09-11).
 *
 * Lives in the pure layer because it carries the cap, the default and both
 * degenerate cases; computing them at draw time would put the module's least
 * obvious derivation where no core test can reach it.
 */
function shownRungs(
	_rungs: ReadonlyArray<QuestionRegister>,
	_depth = 1,
): ShownRungs {
	throw new Error('socratize shownRungs: not implemented');
}

// Intentionally unfrozen — `./index.tsx` freezes the composed `Lens`
// object at construction time, the consumer-facing freeze boundary.
const socratizeCore = {
	applicability,
	config,
	readModel,
	readElements,
	partitionModel,
	questionsAt,
	presentRungs,
	shownRungs,
};

export default socratizeCore;
