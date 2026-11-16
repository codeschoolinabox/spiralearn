import type { Datum, DatumPath } from '../../reading/types.js';

/**
 * An expression as the program wrote it: the reader's datum, and its path in
 * the read program. The environment model evaluates written datums and nothing
 * else, so every expression it evaluates has a path.
 */
type LocatedDatum = {
	readonly datum: Datum;
	readonly path: DatumPath;
};

export default LocatedDatum;
