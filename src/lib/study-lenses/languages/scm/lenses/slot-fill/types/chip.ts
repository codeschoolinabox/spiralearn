/**
 * One piece in the bank: a text, and an id the board refers to it by.
 *
 * @remarks
 * No field says whether a chip is a decoy, and the id is given by the chip's
 * place in the shuffled bank — so nothing a page holds tells a decoy apart until
 * the board is solved and it is simply left over.
 */
type Chip = {
	readonly id: string;
	readonly text: string;
};

export default Chip;
