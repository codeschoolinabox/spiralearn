import type Value from '../../evaluating/types/value.js';

import type LambdaProcedure from './lambda-procedure.js';

/** A value of the substitution model: the shelf's values and its lambdas. */
type SubstitutionValue = Value<LambdaProcedure>;

export default SubstitutionValue;
