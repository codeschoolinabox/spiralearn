/**
 * What a program did that the substitution model cannot describe: assign,
 * mutate a pair, define a name a second time, or make or force a promise —
 * each needs state, which substitution has none of — or define a name inside
 * a body, which needs no state but has no substitution rule.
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
