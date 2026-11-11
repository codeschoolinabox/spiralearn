/**
 * The four values the lens reads from its configuration: the core's two
 * controls, whether the source is shown, and the seed the series is drawn
 * from.
 *
 * @remarks
 * A flat record of primitives, so it is a lens configuration as it stands.
 */
type Settings = {
	/** The share of candidates lifted out, in `[0, 1]`. */
	readonly fraction: number;
	/** How many decoys are asked for — a whole number, zero or more. */
	readonly decoys: number;
	/** Whether the source text is on screen beside the board. */
	readonly showSource: boolean;
	/** The seed the puzzle's series is drawn from. */
	readonly seed: number;
};

export default Settings;
