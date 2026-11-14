import type PrimitiveName from './primitive-name.js';

/** A procedure the shelf supplies, named by the name it is bound to. */
type PrimitiveProcedure = {
	readonly type: 'primitive';
	readonly name: PrimitiveName;
};

export default PrimitiveProcedure;
