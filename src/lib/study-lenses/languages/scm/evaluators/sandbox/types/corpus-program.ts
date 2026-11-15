/**
 * One corpus program, read from disk when the bench is built.
 *
 * @remarks
 * `level` is the name of the directory under `spiralearn/scheming/` the
 * program sits in — the level it is written for; `file` is its file name;
 * `source` is its text.
 */
type CorpusProgram = {
	readonly level: string;
	readonly file: string;
	readonly source: string;
};

export default CorpusProgram;
