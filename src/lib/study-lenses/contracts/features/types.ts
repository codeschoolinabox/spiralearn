/**
 * The features kind's contract: the envelope by which a program's language
 * features are named and listed. README.md carries the domain model and the
 * glossary.
 *
 * This file imports nothing, and names no feature: every language mints its
 * own ids and defines whatever it attaches to them, in its own directory.
 */

/**
 * The id of one feature of a programming language — a keyword, a builtin, a
 * syntactic form, whatever its language counts as a feature.
 *
 * @remarks
 * Minted by the language, and unique within it. Opaque everywhere else: a
 * pack says which ids it translates, a level which it admits, and neither
 * reads meaning into the string. A language that wants its ids checked types
 * them as a union of literals in its own directory; that union is assignable
 * here.
 */
export type FeatureId = string;

/**
 * The features one program uses: each id once, in the order the language's
 * own pass meets them.
 *
 * @remarks
 * An embodiment carries this list. It is what a coverage check reads, and
 * part of what a level's judgement reads. A feature a program does not use is
 * absent; how often one is used, and where, is the language's own facts'.
 */
export type Features = ReadonlyArray<FeatureId>;
