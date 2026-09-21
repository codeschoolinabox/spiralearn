// cspell:ignore scanme spellme

/**
 * @file Canonical types for the scanme lens.
 *
 * The domain model in TypeScript: the three fates and the table that
 * pins them, the binary standing, one element as this exercise holds
 * it, the direction of a step, and the scan the surface renders —
 * whole or partial.
 *
 * This lens has **no configuration**, so no configuration contract is
 * declared here; `./README.md` § Configuration argues the absence
 * rather than leaving it unexplained.
 *
 * See `./README.md` for the walk, the position model, the three
 * regions of a partial reading, and the vocabulary these types encode.
 * The element sequence itself is not derived here — see
 * `../../languages/js/lib/scanning/README.md`.
 */

import type {
	InputElement,
	InputElementKind,
} from '../../languages/js/lib/scanning/types.js';

/**
 * Where an element ends up.
 *
 * A **consumer's** word by the derivation's own account: that leaf
 * "reports what the scanner produced and says nothing about what
 * becomes of it" (`../../languages/js/lib/scanning/DOCS.md` § Out of scope). Every
 * element has one.
 *
 * The three words are `spellme`'s, unchanged, and they name
 * destinations this surface never draws — nothing moves here, so a
 * fate is rendered on the character where it already sits.
 */
export type Fate = 'token-tape' | 'set-aside' | 'consumed';

/**
 * The two kinds lifted out and kept. The hashbang is here rather than
 * with the evaporating kinds because it is authored text that was
 * lifted out, and evaporating it would teach that it was layout. The
 * specification discards it without ruling on where a surface should
 * put it, so this is a lens's call; `spellme` makes the same one.
 */
export type SetAsideKind = 'Comment' | 'HashbangComment';

/** The two kinds that evaporate. */
export type ConsumedKind = 'WhiteSpace' | 'LineTerminator';

/**
 * The ten kinds that land on the token tape, derived rather than
 * spelled out.
 *
 * ⚠ **Deliberately NOT `spellme`'s `ClaimableKind`**, which is the same
 * ten members and a different concept: that union answers "which kinds
 * does that exercise ask a learner to claim", a pedagogical decision
 * its own `types.ts` reserves to itself. This one answers "which kinds
 * are neither set aside nor consumed", which is a fact about the
 * partition. They coincide today and are not the same question, so
 * neither is derived from the other.
 */
export type TokenTapeKind = Exclude<
	InputElementKind,
	SetAsideKind | ConsumedKind
>;

/**
 * The fate table's type, with **every row pinned by value**.
 *
 * Totality over the derivation's fourteen kinds catches a *missing*
 * row; the three intersections catch a *wrong* one, pinning each kind
 * to the exact fate it has rather than merely to some fate.
 *
 * ⚠ **Do not weaken this to `Record<InputElementKind, Fate>`.** That is
 * the shape `spellme` deliberately went beyond, and it is weaker than
 * `spellme`'s in the rows that matter most here: its intersection
 * covers only the ten token-tape kinds, so a wrong *trivia* row — the
 * four this lens exists to draw and that exercise never asks about —
 * compiles clean there. Pinning all fourteen is what makes a
 * divergence "a type error in whichever module diverges" — the
 * README's own wording, and the honest one: the sibling's pin is
 * one-sided, so a wrong trivia row introduced *there* still compiles
 * *there*. What this type buys is that this module cannot drift
 * silently, in any row (`./README.md` § The three fates, and the mark).
 */
export type PinnedFateTable = Record<InputElementKind, Fate> &
	Record<TokenTapeKind, 'token-tape'> &
	Record<SetAsideKind, 'set-aside'> &
	Record<ConsumedKind, 'consumed'>;

/**
 * Whether the scanner has read one element.
 *
 * **Binary, and that is a contract decision.** Read / not read is true
 * of every element; *which* element is current is a singleton pointer
 * with a different cardinality, and it rides `aria-current` rather than
 * a third value here. A three-valued standing would make
 * `[data-standing='scanned']` false of the current element — which has
 * been scanned — so a selector for everything the scanner has read
 * would always miss the most interesting one.
 *
 * Derived from the position and the element's own place in the walk;
 * never stored, and never a judgement of anything.
 */
export type Standing = 'scanned' | 'unscanned';

/**
 * One element as this exercise holds it: the derivation's element, the
 * fate its kind implies, and the one mark.
 *
 * `marked` says **the syntactic grammar reads a line break here**. Two
 * elements carry it: a `LineTerminator`, which is one directly, and a
 * block comment containing one, which ECMA-262 §12.4 makes one for the
 * syntactic grammar.
 *
 * It names a **property, never a consequence**: whether automatic
 * semicolon insertion actually fired depends on the production it
 * lands in, and this lens does not know that.
 *
 * ⚠ `marked` is the one property here that is **not** a function of the
 * element kind alone — for a `Comment` it reads that comment's own
 * text. So "this lens derives no element" means no *input element*,
 * never no *property*.
 */
export type StepElement = {
	readonly element: InputElement;
	readonly fate: Fate;
	readonly marked: boolean;
};

/** Which way the learner asked the scanner to move. */
export type StepDirection = 'forward' | 'backward';

/**
 * The two regions of a stopped scan that the walk does not cover.
 *
 * Both are slices of the program's text. `unaccounted` is **empty**
 * where the account's boundary and the machine's reported offset
 * coincide, and where the machine reports no offset at all — in both
 * cases there is no middle region and the surface draws no span for
 * it, rather than drawing an empty one.
 */
export type TailRegions = {
	/**
	 * Characters the scanner read **cleanly** that the account's
	 * boundary does not reach — always trivia, because the boundary is
	 * fixed by the last token or set-aside comment and trivia is
	 * neither. Read, and carrying no fate: nothing published says what
	 * became of them.
	 */
	readonly unaccounted: string;
	/** The failing turn and everything after it, reached by nothing. */
	readonly remainder: string;
};

/**
 * Everything the surface renders, derived once per embodiment.
 *
 * **A discriminated union rather than one record with optional
 * members**, so the fields that exist only for a stopped scan cannot
 * be read on a whole reading at all. The alternative — one shape with
 * `offset?` and `message?` — makes every read of
 * them a narrowing the compiler cannot force, which is the same
 * accepted cost embody weighed for its own shared `value` name and
 * that this lens is not obliged to inherit.
 *
 * `source` is on **both** arms and is `facts.source.value`. **It is the
 * only source of characters anywhere in this lens**: the walk supplies
 * each element's boundaries, its kind and its mark, and never its
 * characters. That makes a whole reading the degenerate case of a
 * stopped one — the boundary at the end of the text, no reported
 * offset, no middle region — rather than a second drawing rule.
 */
export type Scan =
	| {
			readonly reading: 'whole';
			readonly source: string;
			readonly walk: ReadonlyArray<StepElement>;
	  }
	| {
			/**
			 * A stopped scan. Its regions are stated against the account's
			 * **derived boundary** — the end of the walk's last element,
			 * and the start of the text on an empty walk — rather than
			 * against any field here:
			 *
			 * - the **walk** covers the text up to the boundary;
			 * - **the unaccounted read** runs from the boundary to the
			 *   reported offset, where one lies past it — trivia the
			 *   scanner completed that the account cannot represent;
			 * - **the remainder** runs from whichever of the two is
			 *   later, to the end of the text.
			 *
			 * That last clause is what keeps the three regions tiling on
			 * the two branches a fixed formula gets wrong: where no
			 * offset is reported, and where an inconsistent account
			 * reports one at or before the boundary.
			 */
			readonly reading: 'partial';
			readonly source: string;
			readonly walk: ReadonlyArray<StepElement>;
			/**
			 * Where the machine says the trouble is, in source offsets, or
			 * `null` where it reports none.
			 *
			 * ⚠ **This is embody's `offset`, never its `position`.** That
			 * cause carries both, and the other one is a line-and-column
			 * pair; and *position* is this lens's own word for how many
			 * elements the scanner has read. Three quantities, one word if
			 * this field is ever renamed.
			 *
			 * **Normalized to `null`** rather than carried as embody's
			 * optional member: the surface must branch on it either way,
			 * and an explicit `null` makes that branch visible in the type
			 * instead of reachable by a spread that drops the key.
			 *
			 * ⚠ **The account's boundary is deliberately NOT a field here.**
			 * It is not published by embody either — no `extent` member
			 * exists on any fact — and it is derivable with no ambiguity:
			 * the bounded sequence tiles the source cut at that boundary,
			 * so the boundary **is** the end of the walk's last element,
			 * and `0` on an empty walk. Carrying it as well would restate a
			 * value the walk already holds, under an invariant no type can
			 * enforce, on the one arm where the two could disagree.
			 */
			readonly offset: number | null;
			/**
			 * The machine's own words for what went wrong, verbatim.
			 *
			 * ⚠ **This is not the explanation.** Embody keeps the parser's
			 * voice here on purpose and assigns learner-worded explanation
			 * to lenses, and this lens explains rather than relays (human
			 * ruling 2026-09-08) — but the explanation is **copy the
			 * component writes**, light, from the facts on this arm. It is
			 * not a derived string, so no type here holds prose.
			 */
			readonly message: string;
	  };

/**
 * Whether the tokens stage published a whole reading or an account's
 * bounded prefix — the value behind `data-reading`.
 *
 * **Derived from `Scan` rather than declared beside it**, so the two
 * cannot drift: an alias written independently would be a second place
 * to edit. Never annotate an arm's `reading` with this — that would
 * widen the literal and destroy the discriminant.
 */
export type Reading = Scan['reading'];
