/**
 * The map kind's contract: a span of source, and the entwinement map between
 * a program as written and its canonical source. README.md carries the domain
 * model and the glossary.
 *
 * This file imports nothing.
 */

/**
 * A run of source text: `start` inclusive, `end` exclusive, both offsets in
 * UTF-16 code units — the package's one span currency.
 *
 * @remarks
 * A span says nothing of which text it indexes: the member that carries it
 * does. Every span in an embodiment's facts, causes and events indexes the
 * canonical source. A language whose tokenizer counts in other units converts
 * at that tokenizer's edge, so no other unit crosses a contract.
 */
export type Span = {
	readonly start: number;
	readonly end: number;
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
 * program with nothing translated has the identity map: a single pair whose
 * two spans are equal and cover the whole source. An embodiment carries the
 * map; projecting a canonical span onto what the learner wrote is a lookup in
 * it.
 */
export type EntwinementMap = ReadonlyArray<SpanPair>;
