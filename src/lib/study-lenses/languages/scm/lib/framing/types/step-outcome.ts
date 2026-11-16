import type PairReference from '../../evaluating/types/pair-reference.js';
import type PrimitiveName from '../../evaluating/types/primitive-name.js';
import type { DatumPath } from '../../reading/types.js';

import type Closure from './closure.js';
import type EnvironmentValue from './environment-value.js';
import type FramingFailure from './framing-failure.js';
import type LocatedDatum from './located-datum.js';
import type MachineState from './machine-state.js';
import type PromiseReference from './promise-reference.js';

/** The fields every outcome carries: the state after the step. */
type After = { readonly state: MachineState };

/** The written datum a moment is about, or `null` when it is about none. */
type About = { readonly origin: DatumPath | null };

/**
 * What one machine step did, and the state after it. Every kind but `move`,
 * `done` and `error` is one moment of the machine; a `move` is a step with no
 * moment — a literal's value handed on, a continuation taken up. `done` and
 * `error` leave nothing further to step.
 */
type StepOutcome = After &
	(
		| (About & {
				readonly kind: 'form';
				readonly formIndex: number;
				/** The form, or for `(define name expression)` its expression. */
				readonly expression: LocatedDatum;
		  })
		| (About & {
				readonly kind: 'lookup';
				readonly name: string;
				readonly value: EnvironmentValue;
				/** The frame the name was evaluated in. */
				readonly frameId: number;
				/** The frame that binds it, or `null` for a primitive. */
				readonly foundIn: number | null;
				readonly hops: number;
		  })
		| (About & { readonly kind: 'procedure'; readonly closure: Closure })
		| (About & {
				readonly kind: 'call';
				readonly closure: Closure;
				readonly arguments: readonly EnvironmentValue[];
				/** The new frame, its parent the closure's frame. */
				readonly frameId: number;
				readonly callerFrameId: number;
				/** True when the call is in tail position: no return is waiting for it. */
				readonly tail: boolean;
		  })
		| (About & {
				readonly kind: 'primitive';
				readonly name: PrimitiveName;
				readonly arguments: readonly EnvironmentValue[];
				readonly value: EnvironmentValue;
		  })
		| (About & {
				readonly kind: 'mutate';
				readonly pair: PairReference;
				readonly slot: 'car' | 'cdr';
				readonly value: EnvironmentValue;
		  })
		| (About & {
				readonly kind: 'let';
				/** The new frame, its parent the frame the `let` was evaluated in. */
				readonly frameId: number;
				readonly parent: number;
				readonly names: readonly string[];
				readonly values: readonly EnvironmentValue[];
		  })
		| (About & {
				readonly kind: 'define' | 'assign';
				/** The frame whose binding was made or changed. */
				readonly frameId: number;
				readonly name: string;
				readonly value: EnvironmentValue;
		  })
		| (About & {
				readonly kind: 'return';
				readonly procedureId: number;
				readonly frameId: number;
				readonly callerFrameId: number;
				readonly value: EnvironmentValue;
		  })
		| (About & {
				readonly kind: 'delay';
				readonly promise: PromiseReference;
				readonly frameId: number;
				/** The `cons-stream` pair whose cdr the promise is; `null` for a `delay`. */
				readonly pair: PairReference | null;
		  })
		| (About & {
				readonly kind: 'force';
				readonly promise: PromiseReference;
				/** True when its value was remembered from an earlier force. */
				readonly memoized: boolean;
				/** The remembered value when `memoized`; otherwise `null`. */
				readonly value: EnvironmentValue | null;
		  })
		| (About & {
				readonly kind: 'remember';
				readonly promise: PromiseReference;
				readonly value: EnvironmentValue;
		  })
		| (About & {
				readonly kind: 'value';
				readonly formIndex: number;
				readonly value: EnvironmentValue;
		  })
		| { readonly kind: 'move' }
		| { readonly kind: 'done' }
		| { readonly kind: 'error'; readonly failure: FramingFailure }
	);

export default StepOutcome;
