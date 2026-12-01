/**
 * The pack kind's contract: translation data for one programming language in
 * one human language, the coverage answer read off a translation, and the
 * translations root that data is fetched from.
 * README.md carries the domain model and the glossary.
 *
 * @remarks
 * `Pack` and `Coverage` are provisional shapes: the translation data is
 * fetched from an outside service whose schema decides their final form, and
 * they are written so that only the seam README.md names reads inside them.
 */

import type { FeatureId, Features } from '../features/types.js';
import type { HumanLanguageId, LanguageId } from '../snippet/types.js';

/**
 * Translation data for one programming language, one version of it and one
 * human language: each feature the pack translates, mapped to its word in
 * that human language.
 *
 * @remarks
 * Reversible: no two features of a pack share a word — a fact the seam checks
 * on a fetched pack, since no type holds it. English has no pack — it is
 * canonical, by identity — and neither has a language with nothing to
 * translate. Only the seam reads `words`, and by own key only; everything
 * else hands a pack on whole. Which pack an embodiment module's builds take
 * is that module's to say.
 */
export type Pack = {
	readonly pl: LanguageId;
	readonly version: string;
	readonly hl: HumanLanguageId;
	readonly words: Readonly<Record<FeatureId, string>>;
};

/**
 * Whether one human language's translation covers one program: the whole
 * answer, never a bare yes.
 *
 * @remarks
 * `used` is the program's features its module's lexicon names, and
 * `missing` those of them the translation lacks, in the same order. A program
 * is covered exactly when `missing` is empty. A share to show beside a human
 * language is counted off the two lists; with nothing in `used` the share is
 * all.
 */
export type Coverage = {
	readonly used: Features;
	readonly missing: Features;
};

/**
 * Where packs and indexes are fetched from: an address, as text, one for a
 * whole session.
 *
 * @remarks
 * Opaque outside the seam: whoever holds a root hands it to the seam's
 * fetching members whole and builds no address from it, so how a pack is
 * addressed under a root stays the seam's alone.
 */
export type TranslationsRoot = string;
