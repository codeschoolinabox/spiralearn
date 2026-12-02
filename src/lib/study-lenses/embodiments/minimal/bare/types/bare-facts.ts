/**
 * What the `bare` module knows of a program: how long its text is, in UTF-16
 * code units. It reads nothing else.
 */
type BareFacts = {
	readonly length: number;
};

export default BareFacts;
