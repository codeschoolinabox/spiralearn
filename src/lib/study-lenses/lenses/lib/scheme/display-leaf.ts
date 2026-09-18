import ABBREVIATION_NAMES from './abbreviation-names.js';

/**
 * Substitute a sugar head for display, or hand the leaf back unchanged.
 *
 * @remarks
 * The single place the expansion happens, so that every consumer agrees rather
 * than each substituting ad hoc. Drawings MAY expand
 * (human ruling 2026-09-18).
 *
 * ⚠ Drawings made OVER THE TEXT correctly refuse to use this. Their premise is
 * that the characters on screen are the characters that were typed, so they
 * annotate instead of rewriting — heading a frame with the name while keeping
 * the literal glyph as its opener, or hatching a level that a prefix opened,
 * which fixes the single most confusing thing about them: stepping a level where
 * no bracket is visible. Whether that annotation posture is right is **still
 * open** and settled per drawing rather than here.
 *
 * Expansion also makes a box-and-pointer drawing lie slightly: with it on, a
 * quoted atom draws as a pair whose car reads `quote`, which is structurally
 * true but no longer matches the source character for character.
 */
export default function displayLeaf(leaf: string, expand: boolean): string {
	if (!expand) return leaf;
	return ABBREVIATION_NAMES[leaf] ?? leaf;
}
