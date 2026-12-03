/**
 * The message kind's contract: learner copy as a message id with typed slots,
 * and the catalog that words it in one human language. README.md carries the
 * domain model and the glossary.
 */

import type { FeatureId } from '../features/types.js';
import type { Placed, Span } from '../map/types.js';
import type { HumanLanguageId } from '../snippet/types.js';

/**
 * The id of one message — a phase's label, a stage cause's framing, a level
 * report's entry, an event's label. Minted by whoever owns the message, and
 * unique among that owner's ids.
 */
export type MessageId = string;

/**
 * One slot of a message, typed by what kind of text it carries, so that the
 * message can be shown in any human language.
 *
 * @remarks
 * `builtin` and `keyword` name a feature of the program's language: shown through the pack in the code's human language, or through the lexicon in English. `name` is a name the
 * learner chose and `value` a value the program or its machine produced —
 * a machine's own message, verbatim, among them: both are shown as written,
 * never translated. `span` is a place in the canonical source; resolving the
 * message adds the same place in what the learner wrote.
 */
export type Slot =
	| { readonly kind: 'builtin'; readonly feature: FeatureId }
	| { readonly kind: 'keyword'; readonly feature: FeatureId }
	| { readonly kind: 'name'; readonly text: string }
	| { readonly kind: 'value'; readonly text: string }
	| { readonly kind: 'span'; readonly span: Span };

/**
 * Learner copy before it is worded: which message, and what fills its slots,
 * keyed by the slot names the message's catalog text uses.
 */
export type Message = {
	readonly id: MessageId;
	readonly slots: Readonly<Record<string, Slot>>;
};

/**
 * One slot of a resolved message: the slot as its owner wrote it, but for a
 * span slot, which carries its place in both texts.
 */
export type ResolvedSlot =
	| Exclude<Slot, { readonly kind: 'span' }>
	| ({ readonly kind: 'span' } & Placed);

/**
 * A message with the text a learner reads, resolved in one human language
 * through its owner's catalog and, for its builtin and keyword slots, the
 * pack.
 *
 * @remarks
 * The id and slots stay beside the text: a consumer that draws its own view
 * of a message — a span as a highlight, a name as a link — reads the slots,
 * and one that only shows words reads `text`. A span slot arrives with
 * `written` beside its `span`, so the consumer draws it without a lookup.
 * `text` is plain text, never markup. `hl` is the human language `text` is in
 * — English where the catalog fell back — so a consumer can mark its language
 * and direction.
 */
export type ResolvedMessage = {
	readonly id: MessageId;
	readonly slots: Readonly<Record<string, ResolvedSlot>>;
	readonly text: string;
	readonly hl: HumanLanguageId;
};

/**
 * One owner's messages worded in one human language: message id to template
 * text, each slot marked as `{name}`.
 *
 * @remarks
 * Whoever owns the ids owns the catalogs: an embodiment module the labels of
 * the phases it alone declares, its stage-cause framings and its levels'
 * reports, and a programming language what several of its modules word alike;
 * a notional machine its event labels; a folder that is a step of a module's
 * or an evaluator's id its names; a lens and the orchestrator their own
 * text. An owner's
 * catalogs are enumerable by human language. The English catalog is complete;
 * a message another catalog lacks is shown from the English one.
 */
export type Catalog = {
	readonly hl: HumanLanguageId;
	readonly messages: Readonly<Record<MessageId, string>>;
};

/**
 * The learner copy of one folder of an embodiment module's or an evaluator's
 * id: a label, one sentence of description, and the catalogs that word the
 * two.
 *
 * @remarks
 * The folder owns both messages and their catalogs, one per human language,
 * the English one complete. Neither message has a slot that names a place.
 * Both are worded in the human language of the orchestrator's own frame, by
 * the orchestrator, never in a build: they say nothing about one program.
 * Where a learner reads them is the orchestrator's to state. A label carries
 * no machine vocabulary; the description says what this folder's member
 * shows.
 */
export type FolderNames = {
	readonly label: Message;
	readonly description: Message;
	readonly catalogs: ReadonlyArray<Catalog>;
};
