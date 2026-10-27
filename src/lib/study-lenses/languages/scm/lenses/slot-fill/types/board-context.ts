/**
 * What the board's words need beyond the puzzle and the progress.
 *
 * @remarks
 * `complete` is whether the skimmer read the program whole — its skim has no
 * failures. `decoysAsked` is the decoy count the settings asked for, which the
 * bank may fall short of.
 */
type BoardContext = {
	readonly complete: boolean;
	readonly decoysAsked: number;
};

export default BoardContext;
