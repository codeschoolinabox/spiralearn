import type BooleanValue from './boolean-value.js';
import type EmptyListValue from './empty-list-value.js';
import type NumberValue from './number-value.js';
import type PairReference from './pair-reference.js';
import type PrimitiveProcedure from './primitive-procedure.js';
import type StringValue from './string-value.js';
import type SymbolValue from './symbol-value.js';
import type UnspecifiedValue from './unspecified-value.js';

/**
 * A Scheme value. `TProcedure` is the compound procedure of the machine that
 * computes with it — each model's procedure is its own, so the shelf leaves
 * it open; `never` where no compound procedure is in play.
 */
type Value<TProcedure = never> =
	| NumberValue
	| BooleanValue
	| StringValue
	| SymbolValue
	| EmptyListValue
	| PairReference
	| PrimitiveProcedure
	| UnspecifiedValue
	| TProcedure;

export default Value;
