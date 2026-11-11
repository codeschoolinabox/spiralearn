/**
 * The two numbers the core reads when it builds a puzzle.
 *
 * @remarks
 * Two of the exercise's three independent controls. The third, whether the
 * source is on screen, is the lens's display choice and never reaches the core.
 */
type Controls = {
	/** The share of candidates lifted out, in `[0, 1]`. */
	readonly fraction: number;
	/** How many decoys are asked for — a whole number, zero or more. */
	readonly decoys: number;
};

export default Controls;
