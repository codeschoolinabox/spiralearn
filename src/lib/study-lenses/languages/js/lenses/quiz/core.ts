/**
 * The pure core of the `quiz` lens — the gate, the configuration
 * factory, and the fold that turns graded answers into what the learner
 * has earned.
 *
 * @remarks Per the region's two-layer module convention, `core.ts`
 * imports no React and knows nothing of the editor. Tests run in vitest
 * without jsdom (see `./tests/core.test.ts`).
 */

import type { LensConfig } from '../../../../contracts/lenses/types.js';
import type { Facts } from '../../embodiments/js/types.js';

import type { MasteryFold } from './types.js';

/**
 * Whether this lens can serve the embodiment. **Three conditions, and
 * losing any one of them serves confidently wrong answers rather than
 * none:** the facts assemble into the form a language level consults,
 * the level admits the snippet type the program is being read under, and
 * the level reports no finding over it.
 *
 * ⚠ **The snippet-type condition is the one that is easy to lose.**
 * Level admission is a **two-axis** judgment and consulting the
 * findings is only one axis — the level also names which snippet types
 * it describes at all, and the host's own marking checks that axis
 * before it looks at any finding. This level describes modules; a
 * program read as a script has sloppy-mode semantics and puts its
 * top-level names on the global scope, which is precisely what the
 * declaration-site, usage and binding questions read. Such a program
 * yields **zero findings** while every answer about it would be wrong.
 *
 * The gate is this lens's whole refusal channel — a lens that cannot
 * serve is never offered, so `./index.tsx` carries no refusal arm and
 * there is nothing to draw for a program that gets this far and fails.
 * That is why the whole admission decision lives here rather than being
 * re-made at render.
 *
 * ⚠ **This exceeds the budget the kind's contract sets for a gate, and
 * the exception is granted rather than worked around** (human ruling
 * 2026-09-10; `../../../../contracts/lenses/README.md` § Rules every lens obeys). Consulting the
 * level walks the whole program, and no cheaper predicate answers the
 * same question, because admission to a level **is** a whole-program
 * property: one disallowed construct anywhere makes every answer
 * untrustworthy. What the exception does not grant is derived-model
 * construction — the level is consulted and nothing is kept.
 *
 * Stays pure and silent: a decline logs nothing and has no side effect
 * of any kind. A stage that did not complete is embody's own machinery
 * reporting at its own site, and a second report from a consumer that
 * did not cause it would be duplicate noise.
 *
 * The condition set is a **superset** of what the question generator
 * requires, so a generator that throws on input it cannot serve is
 * correctly fenced by this gate alone.
 */
function applicability(_facts: Facts): boolean {
	throw new Error('quiz applicability: not implemented');
}

/**
 * Resolves this lens's configuration from the cascade's merged
 * overrides.
 *
 * ⚠ **Unknown keys pass through unchanged rather than being dropped.**
 * The record this receives is already this lens's own slice of the
 * cascade, so anything unfamiliar in it was addressed to this lens by
 * someone, and discarding it would answer a configuration nobody wrote.
 * The declared key (`./types.ts` `QuizLensConfig`) is the **read**
 * surface, never the accepted one.
 *
 * Returns a frozen record. Caller-supplied values are cloned rather than
 * frozen where they lie, so resolving a configuration never mutates what
 * the caller still holds.
 */
function config(_overrides: Partial<LensConfig> = {}): LensConfig {
	throw new Error('quiz config: not implemented');
}

/**
 * Folds one graded answer into what the learner has earned, keyed on the
 * question's concept group.
 *
 * A **correct** answer accrues one step to that group and to every group
 * the same gesture earns — the question's own group also clearing its
 * outstanding mark, each earned peer gaining **accrual only**, because a
 * peer's mark is cleared solely by answering that peer's own question.
 * Accrual is capped, and the set is deduplicated so no group is credited
 * twice by one gesture.
 *
 * An **incorrect** answer marks the question's own group at whatever
 * accrual already stood — never decrementing it — and propagates
 * nothing: a wrong answer earns nothing for anyone.
 *
 * A **malformed** verdict returns what it was given, by reference. It
 * means a defect in this lens rather than a wrong learner, and a defect
 * must not cost a learner what they earned; returning the same reference
 * also lets the surface skip redrawing.
 *
 * Pure and total. A group absent from the prior state starts from
 * nothing before the verdict applies, and no record is kept of which
 * question was answered — practice here is disposable, so meeting the
 * same question again accrues again.
 */
const masteryFold: MasteryFold = function masteryFold(_prior, _item, _verdict) {
	throw new Error('quiz masteryFold: not implemented');
};

// Intentionally unfrozen — `./index.tsx` freezes the composed `Lens`
// object at construction time, the consumer-facing freeze boundary.
const quizCore = { applicability, config, masteryFold };

export default quizCore;
