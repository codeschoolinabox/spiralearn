/**
 * The environment machine's moments — notional-machine.md's `###` headings,
 * one for one; each is one event kind and one gate.
 */
type EnvironmentMoment =
	| 'form'
	| 'lookup'
	| 'procedure'
	| 'call'
	| 'primitive'
	| 'mutate'
	| 'let'
	| 'define'
	| 'assign'
	| 'return'
	| 'delay'
	| 'force'
	| 'remember'
	| 'value'
	| 'error';

export default EnvironmentMoment;
