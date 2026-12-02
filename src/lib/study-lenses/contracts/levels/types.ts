/**
 * The level kind's contract: what every language level under
 * `embodiments/<language>/<module id>/levels/<level id>/` exports. A level is
 * a passive, consultable library — data and one pure function; never a plugin,
 * never an actor.
 *
 * README.md carries the mechanics and the glossary; DOCS.md carries the
 * architectural sketch this file locks. The package glossary
 * (../../README.md) owns the shared vocabulary.
 */

import type { Embodiment, ModuleId } from '../embodiments/types.js';
import type { Span } from '../map/types.js';
import type { Catalog, Message } from '../message/types.js';

/**
 * The id of a language level, unique within its notation — the embodiment
 * module it sits with. Two modules may each have a level of one id; they are
 * two levels.
 */
export type LevelId = string;

/**
 * A level's answer about one embodiment: the program stays inside the level,
 * steps outside it, or cannot be judged.
 *
 * @remarks
 * `cannot-judge` is the level's own answer, for an embodiment whose barring
 * edge bars what the judgement needs and for one whose facts no guard the
 * level reads opens. No level held is an absence, never a fourth value.
 */
export type Verdict = 'yes' | 'no' | 'cannot-judge';

/**
 * One place a program meets a level's edge: a message of the module the
 * level sits with, with typed slots, and the span of canonical source it is about.
 *
 * @remarks
 * Unworded: whoever runs the level resolves it through the level's catalogs,
 * in the code's human language, and projects `span` onto what the learner
 * wrote. An entry carries no severity — what a "no" does to a session is the
 * orchestrator's ruling over the whole program, never a property of one
 * entry.
 */
export type ReportEntry = Message & {
	readonly span: Span;
};

/**
 * What a level's judgement returns: a verdict with its report. The report
 * may be empty under any verdict.
 */
export type Judgement = {
	readonly verdict: Verdict;
	readonly report: ReadonlyArray<ReportEntry>;
};

/**
 * What every language level exports. Stateless and pure throughout: the same
 * embodiment produces the same judgement, and callers own all memoization.
 *
 * @remarks
 * `notation` is the id of the embodiment module the level sits with, whose
 * embodiments it judges; `id` is unique within it. A level only subsets: it
 * is a filter on what that notation lets a learner write, and changes nothing
 * of what a program means. `label` is the level's
 * display name, a message worded by `catalogs`. `judge` reads a whole
 * embodiment — its features list, its canonical source, and its module's
 * facts through that module's guard — and is
 * total: it returns a judgement for every embodiment and never throws. It is
 * run by the orchestrator over a finished embodiment, never inside a build.
 * `catalogs` are the catalogs of the embodiment module the level sits with,
 * for the label and for every message a report can carry, one per human
 * language, the English one complete.
 * Levels never ship lenses.
 */
export type Level = {
	readonly id: LevelId;
	readonly notation: ModuleId;
	readonly label: Message;
	readonly judge: (embodiment: Embodiment) => Judgement;
	readonly catalogs: ReadonlyArray<Catalog>;
};
