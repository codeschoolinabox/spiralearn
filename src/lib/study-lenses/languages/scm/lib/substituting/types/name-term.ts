import type { DatumPath } from '../../reading/types.js';

/** A symbol in an expression: a reference to a name. */
type NameTerm = {
	readonly kind: 'name';
	readonly name: string;
	readonly origin: DatumPath | null;
};

export default NameTerm;
