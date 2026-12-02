/**
 * The map kind's contract: a span of source, a place in both of a program's
 * texts, the text map between a program as written and its canonical source,
 * and the static entity with the two indexes that reach one. README.md
 * carries the domain model and the glossary.
 *
 * This file imports nothing.
 */

/**
 * A run of source text: `start` inclusive, `end` exclusive, both offsets in
 * UTF-16 code units — the package's one span currency.
 *
 * @remarks
 * A span says nothing of which text it indexes: the member that carries it
 * does. A member named `span` indexes the canonical source, wherever it
 * stands; a member named `written` indexes the source as written. A language
 * whose tokenizer counts in other units converts at that tokenizer's edge, so
 * no other unit crosses a contract.
 */
export type Span = {
	readonly start: number;
	readonly end: number;
};

/**
 * A place in a program, in both of its texts: `span` in the canonical source,
 * and `written`, the same place in the source as written — `span` projected
 * through the program's text map.
 *
 * @remarks
 * Whatever an embodiment or a run hands a consumer that has a place carries
 * it this way — a static entity, a stage cause, an element left untranslated,
 * a shown event, a span slot of a resolved message — so a consumer draws
 * `written` and converts none of them. A span a module keeps in its own
 * facts beyond the entity header is promised no `written`. The two are present together or absent
 * together: {@link Unplaced} is the other arm.
 */
export type Placed = {
	readonly span: Span;
	readonly written: Span;
};

/** What has no place in the text: neither span. */
export type Unplaced = {
	readonly span?: never;
	readonly written?: never;
};

/**
 * One stretch of a program in both of its texts: the span it occupies in the
 * source as written, and the span it occupies in the canonical source.
 */
export type SpanPair = {
	readonly written: Span;
	readonly canonical: Span;
};

/**
 * The map between a program as written and its canonical source: span pairs
 * that together cover both texts whole, sorted by `written.start`, never
 * overlapping in either text.
 *
 * @remarks
 * Neighbouring stretches that are the same text in both are one pair, so a
 * program with nothing translated or lowered has the identity map: a single
 * pair whose two spans are equal and cover the whole source. An embodiment
 * carries the map; projecting a canonical span onto what the learner wrote
 * is a lookup in it, made where a place is published, and so is going from a
 * written offset
 * to the canonical text.
 */
export type TextMap = ReadonlyArray<SpanPair>;

/**
 * The name of one static entity within its program, minted by the language.
 *
 * @remarks
 * An id is a function of the program, never of a build: every build of one
 * program mints the same ids, and an evaluator, which holds no embodiment,
 * derives the same id from the program value it was handed. One program's ids
 * share one namespace across its stages, so a language prefixes an id by what
 * it names.
 */
export type EntityId = string;

/**
 * What every static entity carries, whatever its language adds: its id, the
 * stage of its module's derivation that produced it, and the place it
 * occupies, in both texts.
 *
 * @remarks
 * `stage` is a stage name in the module's own vocabulary. `span` indexes the
 * canonical source and `written` the source as written; both are absent for
 * an entity with no place in the text. `id`, `stage` and `span` are functions
 * of the program; `written` is a function of the build input, since the text
 * map is. The header carries no tie and no kind: an entity's data and its
 * references to other entities are its language's own type, read behind that
 * language's guard.
 */
export type StaticEntity = {
	readonly id: EntityId;
	readonly stage: string;
} & (Placed | Unplaced);

/**
 * The two entry points into a program's static entities that need no
 * knowledge of its language.
 *
 * @remarks
 * `byId` holds every entity the module publishes under its id, one record for
 * all stages; an id no entity answers to reads as `undefined`, and is read by
 * own key only. `byOffset` holds, for each stage that places entities in the
 * text, one slot per UTF-16 code unit of the canonical source: the innermost
 * entity of that stage there, or `null`. Its stage keys are the same for
 * every program of a module, and a read under a stage it has no key for is
 * `undefined`.
 *
 * The entries are the language's own entity objects, the same frozen objects
 * its facts hold. A module with nothing to tie publishes both empty. An
 * `Entwinement` over a language's entity type is assignable to the bare one.
 */
export type Entwinement<Entity extends StaticEntity = StaticEntity> = {
	readonly byId: Readonly<Record<EntityId, Entity | undefined>>;
	readonly byOffset: Readonly<
		Record<string, ReadonlyArray<Entity | null> | undefined>
	>;
};
