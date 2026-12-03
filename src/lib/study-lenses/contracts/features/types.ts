/**
 * The features kind's contract: the envelope by which a program's language
 * features are named and listed. README.md carries the domain model and the
 * glossary.
 *
 * This file imports nothing, and names no feature: every embodiment module
 * mints its own ids and defines whatever it attaches to them, in its own
 * directory.
 */

/**
 * The id of one feature of a program — a keyword, a builtin, a syntactic
 * form, whatever the embodiment module that reads the program counts as a
 * feature.
 *
 * @remarks
 * Minted by the embodiment module, or by its language where several of that
 * language's modules share their ids, and unique within it. Opaque everywhere
 * else: a pack says which ids it translates, a level which it admits, and
 * neither reads meaning into the string. A module that wants its ids checked
 * types them as a union of literals in its own directory; that union is
 * assignable here.
 */
export type FeatureId = string;

/**
 * The features one program uses: each id once, in the order the module's own
 * pass meets them.
 *
 * @remarks
 * An embodiment carries this list. It is what a coverage check reads, and
 * part of what a level's judgement reads. A feature a program does not use is
 * absent; how often one is used, and where, is the module's own facts'.
 */
export type Features = ReadonlyArray<FeatureId>;
