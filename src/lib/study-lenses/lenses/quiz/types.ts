/**
 * @file Canonical types for the quiz lens.
 *
 * The domain model in TypeScript: the one configuration key this lens
 * declares, the two-channel mastery contract — the per-group state, the
 * fold that accrues it, and the colour-free channels that render it —
 * and the three pieces of per-pick state the panel needs.
 *
 * Nothing here declares a question, an answer key or a verdict: those
 * belong to `../../languages/js/lib/questioning/quizzing/types.ts`, and this lens
 * consumes them. Nothing here declares a syntax element either; that is
 * `../../languages/js/lib/classifying/types.ts`.
 *
 * See `./README.md` for the interaction contract, the reset matrix and
 * the vocabulary these types encode, and `./DOCS.md` for the shape a
 * correct implementation takes.
 */

import type { Category } from '../../languages/js/lib/classifying/types.js';
import type {
	QuizItem,
	Verdict,
} from '../../languages/js/lib/questioning/quizzing/types.js';

// ─────────────────────────────────────────────────────────────────────────────
// Configuration
// ─────────────────────────────────────────────────────────────────────────────

/**
 * What this lens reads from its resolved configuration. One key, and it
 * is declared ahead of its consumer rather than discovered at
 * consumption time.
 *
 * @remarks
 * `categories` is an **allow-list**: the element categories that stay
 * clickable. It is the **serializable projection** of a field the
 * question generator's own filter already carries, and it matches that
 * field in neither shape nor default — permanently, in both cases:
 *
 * - the upstream field is a record keyed by category, and this kind's
 *   configuration admits primitives and primitive arrays only, so no
 *   lens can carry that shape;
 * - the upstream field is **deny**-shaped (a missing key still passes)
 *   and this one is **allow**-shaped (naming a category is what keeps
 *   it), so translating an allow-list into per-key booleans one-for-one
 *   yields a filter that excludes nothing.
 *
 * ⚠ And a third, which is the one that will be discovered late if it is
 * not written down now: the upstream field is matched against an element
 * whose own `categories` is **plural** and primary-first. Whether naming a
 * category keeps an element on its **primary** category or on **any** of
 * them is unstated at both ends. It is free to settle while the key is
 * unconsumed and expensive to settle afterwards.
 *
 * The mapping between them is therefore the unbuilt contract event, and
 * the increment that consumes this key settles all three at once.
 *
 * Typed to the closed category union rather than to bare strings so a
 * misspelled category is a compile error rather than a silently
 * ineffective filter; the union is string literals throughout, so the
 * key stays within what this kind's configuration admits. Declaring a
 * key documents what this lens reads and does not narrow what the
 * record may carry — see `./README.md` § Configuration.
 */
export type QuizLensConfig = Readonly<{
	categories?: ReadonlyArray<Category>;
}>;

// ─────────────────────────────────────────────────────────────────────────────
// Mastery — the two channels, and the fold that moves them
// ─────────────────────────────────────────────────────────────────────────────

/**
 * What one concept group has earned, on two orthogonal channels.
 *
 * @remarks
 * Two channels rather than one number, and neither depends on hue, so a
 * learner with colour-vision deficiency reads both: a red/green pairing
 * would collapse them onto one axis and make the pair unreadable.
 *
 * - `progress` — how much of this group is mastered. **Monotonic**: it
 *   rises on a correct answer and is never decremented, because a wrong
 *   answer records that something is outstanding rather than
 *   confiscating what was already understood. The curve is a **0-to-1
 *   accrual** (human ruling 2026-06-28, over a consecutive-correct
 *   counter and over a threshold-to-unlock).
 * - `wrong` — whether something in this group is outstanding. Set by an
 *   incorrect answer at whatever progress already stood, and cleared
 *   only by answering that group correctly again.
 *
 * A malformed verdict moves neither, in either direction: a defect in
 * this lens must not cost a learner what they earned.
 */
export type GroupMastery = Readonly<{
	progress: number;
	wrong: boolean;
}>;

/**
 * Everything the learner has earned this mount, one entry per concept
 * group.
 *
 * @remarks
 * Keyed on the **group**, never on a question's identity: mastery is a
 * property of the idea, which is what lets one correct answer redraw
 * every element carrying that idea, and what lets credit survive a
 * re-keying of the questions themselves.
 *
 * `Partial` because a miss must type as `undefined`. This repo does not
 * set `noUncheckedIndexedAccess`, so a bare `Record` would type every
 * miss as a hit — the same reading the sibling engine's own port
 * corrected for the same reason (2026-08-25). ⚠ Unlike that engine, the
 * keys here cannot collide with `Object.prototype` names: every group
 * key carries an axis prefix, so no program-supplied name can ever
 * become a bare `__proto__` or `toString`. The `Partial` is about the
 * type telling the truth, not about prototype safety.
 *
 * Per-mount and disposable: empty at mount, and it dies with the mount.
 */
export type MasteryState = Readonly<Partial<Record<string, GroupMastery>>>;

/**
 * Folding one graded answer into what the learner has earned.
 *
 * @remarks
 * Pure, and total over every verdict. A **correct** answer accrues one
 * step to the question's own group **and** to every group that question
 * names as earned by the same gesture — the peers gaining accrual only,
 * because an outstanding mark is cleared solely by answering that peer's
 * own question. An **incorrect** answer marks the question's own group
 * and propagates nothing. A **malformed** verdict returns what it was
 * given, unchanged and by reference.
 */
export type MasteryFold = (
	prior: MasteryState,
	item: QuizItem,
	verdict: Verdict,
) => MasteryState;

// ─────────────────────────────────────────────────────────────────────────────
// Mastery, projected onto the surface
// ─────────────────────────────────────────────────────────────────────────────

/**
 * How dense one element's accrual mark is drawn — four levels, and four
 * is the whole scale.
 *
 * @remarks
 * The accrual step admits exactly four non-zero values, so four levels
 * are a **lossless** encoding rather than an approximation of one: every
 * distinct amount a group can have earned reads as a distinct mark. A
 * continuous width would carry no more information, and would cost the
 * arrangement the in-place property the whole surface rests on.
 */
export type ProgressBucket = 1 | 2 | 3 | 4;

/**
 * Where the two mastery channels are drawn, ready for the surface.
 *
 * @remarks
 * Both lists carry **one entry per element**, not one per question, so
 * mastery earned on one occurrence paints every occurrence sharing its
 * group. Several questions routinely anchor at one element, so the
 * projection dedupes to that invariant: same-group questions collapse
 * identically, and an element mastered in several groups keeps the
 * **highest** level across them rather than being drawn once per group.
 *
 * The two channels are independent — an element can be in either, both,
 * or neither — and neither carries a hue.
 */
export type MasteryDecos = Readonly<{
	progress: ReadonlyArray<
		Readonly<{ range: readonly [number, number]; bucket: ProgressBucket }>
	>;
	wrong: ReadonlyArray<readonly [number, number]>;
}>;

// ─────────────────────────────────────────────────────────────────────────────
// What the component holds across renders, within one pick
//
// Three of the five things a pick holds. The other two — its span, and the
// bundle of questions at that span — are derived rather than held, and are
// declared where they are produced; `./DOCS.md` § Decisions records that call.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Which of the picked element's questions is selected, or `null` when
 * none is.
 *
 * @remarks
 * An index into the questions anchored at the picked element, in the
 * order they arrived. The default is the **first panel question** in
 * that set, found by scanning all of it — never by taking the first —
 * and it resolves to `null` where there is no panel question at all.
 *
 * ⚠ That default is what keeps the program from ever arming itself:
 * selecting a code-gesture question is what arms the program, so a
 * default that happened to land on one would arm it the moment a learner
 * picked an element. Stated as this lens's own rule rather than as a
 * consequence of the order questions arrive in, so it survives any
 * change to that order.
 *
 * Per-mount; resets to its default on a re-pick and on a new program.
 */
export type ActiveTab = number | null;

/**
 * The verdicts earned within the current pick, one per answered
 * question.
 *
 * @remarks
 * Keyed by question so switching between the questions on one element
 * never shows one question's verdict under another's prompt — which is
 * the sole reason this shape exists rather than a single verdict.
 *
 * Scoped to the **pick**: cleared when a different element is picked and
 * when the program changes, preserved across a switch within one pick.
 * The record that outlives a pick is `MasteryState`, not this.
 *
 * `Partial` for the same reason as `MasteryState`, and here it is load
 * bearing rather than tidy: whether the program is armed is derived from
 * the active question having **no** verdict yet, so a type that hid the
 * `undefined` would hide the value that derivation branches on.
 */
export type VerdictsByItemId = Readonly<Partial<Record<string, Verdict>>>;

/**
 * The spans a learner has clicked for the active code-gesture question,
 * before confirming.
 *
 * @remarks
 * One substrate for both code gestures, differing only in how a click
 * stages: the single-target gesture keeps one slot, so a click replaces
 * what is staged; the exhaustive gesture keeps a set, so a click toggles
 * membership on **exact span equality**.
 *
 * ⚠ The equality is exact because grading compares the whole set for
 * equality: a toggle-set equals the target set if and only if exactly
 * the targets were toggled, so adjacent-but-unequal spans must be
 * distinct members and toggling twice must be doing nothing.
 *
 * Empty while the program is unarmed; cleared on a switch, a re-pick and
 * a new program.
 */
export type PendingSelection = ReadonlyArray<readonly [number, number]>;
