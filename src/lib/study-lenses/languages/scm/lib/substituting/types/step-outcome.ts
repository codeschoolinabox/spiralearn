import type { DatumPath } from '../../reading/types.js';

import type MachineState from './machine-state.js';
import type ModelBreakCause from './model-break-cause.js';
import type Rewrite from './rewrite.js';
import type SubstitutionFailure from './substitution-failure.js';
import type SubstitutionValue from './substitution-value.js';
import type Term from './term.js';

/**
 * What one machine step did, and the state after it. `done` and the two
 * ending kinds leave nothing further to step.
 */
type StepOutcome =
	| {
			readonly kind: 'form';
			readonly state: MachineState;
			readonly expression: Term;
	  }
	| {
			readonly kind: 'rewrite';
			readonly state: MachineState;
			readonly rewrite: Rewrite;
	  }
	| {
			readonly kind: 'define';
			readonly state: MachineState;
			readonly name: string;
			readonly value: SubstitutionValue;
	  }
	| {
			readonly kind: 'value';
			readonly state: MachineState;
			readonly value: SubstitutionValue;
	  }
	| { readonly kind: 'done'; readonly state: MachineState }
	| {
			readonly kind: 'model-break';
			readonly state: MachineState;
			readonly cause: ModelBreakCause;
			readonly origin: DatumPath | null;
	  }
	| {
			readonly kind: 'error';
			readonly state: MachineState;
			readonly failure: SubstitutionFailure;
	  };

export default StepOutcome;
