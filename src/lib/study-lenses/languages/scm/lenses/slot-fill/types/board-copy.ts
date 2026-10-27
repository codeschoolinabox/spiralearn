/**
 * What the board says to the learner, in words.
 *
 * @remarks
 * Learner copy: no word a learner would need this package's glossary for.
 * `notes` say what the board cannot offer, in this order where several hold:
 * a program the skimmer could not read whole, nothing to put back, fewer decoys
 * than asked. `feedback` is the solved line once solved, else the last move's
 * outcome, or nothing without a last move.
 * `lifted` says how many pieces the fraction hides, of how many. `leftover`
 * names the chips that never had a slot, once the board is solved, and is
 * empty before.
 */
type BoardCopy = {
	readonly task: string;
	readonly status: string;
	readonly notes: readonly string[];
	readonly lifted: string;
	readonly feedback: string | undefined;
	readonly leftover: readonly string[];
};

export default BoardCopy;
