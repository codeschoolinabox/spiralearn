/**
 * What a program did that the substitution model cannot describe: assign,
 * mutate a pair, define a name a second time or inside a body, or make or
 * force a promise. Each needs state, which substitution has none of.
 */
type ModelBreakCause =
	| 'set!'
	| 'set-car!'
	| 'set-cdr!'
	| 'redefinition'
	| 'internal-define'
	| 'delay'
	| 'cons-stream'
	| 'force';

export default ModelBreakCause;
