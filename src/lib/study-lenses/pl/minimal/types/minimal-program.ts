/**
 * The program type of `minimal`: what its evaluators receive. The language
 * has no configuration of its own, so a program value is its canonical source
 * alone.
 */
type MinimalProgram = {
	readonly source: string;
};

export default MinimalProgram;
