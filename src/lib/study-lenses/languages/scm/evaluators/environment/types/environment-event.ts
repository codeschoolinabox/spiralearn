import type PrimitiveName from '../../../lib/evaluating/types/primitive-name.js';
import type EnvironmentValue from '../../../lib/framing/types/environment-value.js';
import type FramingFailure from '../../../lib/framing/types/framing-failure.js';
import type LocatedDatum from '../../../lib/framing/types/located-datum.js';
import type EventStamp from '../../types/event-stamp.js';

import type WrittenBinding from './written-binding.js';

/**
 * One moment of a run, in the environment model's vocabulary —
 * notional-machine.md names each. Frames, procedures and promises are named by
 * id; a lens folds the events into the picture of the environments. Text
 * fields are written as Scheme prints. `formIndex` on `form` and `value`,
 * `name` on `define`, and `text` on `define` and `value` are the substitution
 * evaluator's field names, so the two evaluators' runs compare form by form
 * (README § Agreeing with the substitution evaluator).
 */
type EnvironmentEvent =
	| (EventStamp<'form'> & {
			readonly formIndex: number;
			readonly expression: LocatedDatum;
	  })
	| (EventStamp<'lookup'> & {
			readonly name: string;
			readonly frameId: number;
			/** The frame that binds it, or `null` for a primitive. */
			readonly foundIn: number | null;
			readonly hops: number;
			readonly value: EnvironmentValue;
			readonly text: string;
	  })
	| (EventStamp<'procedure'> & {
			readonly procedureId: number;
			readonly name: string | null;
			readonly parameters: readonly string[];
			/** The frame it was made in, which its calls extend. */
			readonly frameId: number;
			readonly text: string;
	  })
	| (EventStamp<'call'> & {
			readonly procedureId: number;
			/** The new frame. */
			readonly frameId: number;
			/** The closure's frame, which the new one extends. */
			readonly parentFrameId: number;
			/** The frame the call was made in. */
			readonly callerFrameId: number;
			readonly bindings: readonly WrittenBinding[];
			readonly tail: boolean;
	  })
	| (EventStamp<'primitive'> & {
			readonly name: PrimitiveName;
			readonly arguments: readonly EnvironmentValue[];
			readonly argumentTexts: readonly string[];
			readonly value: EnvironmentValue;
			readonly text: string;
	  })
	| (EventStamp<'mutate'> & {
			readonly pairId: number;
			readonly slot: 'car' | 'cdr';
			readonly value: EnvironmentValue;
			readonly text: string;
	  })
	| (EventStamp<'let'> & {
			readonly frameId: number;
			readonly parentFrameId: number;
			readonly bindings: readonly WrittenBinding[];
	  })
	| (EventStamp<'define' | 'assign'> & {
			readonly frameId: number;
			readonly name: string;
			readonly value: EnvironmentValue;
			readonly text: string;
	  })
	| (EventStamp<'return'> & {
			readonly procedureId: number;
			readonly frameId: number;
			readonly callerFrameId: number;
			readonly value: EnvironmentValue;
			readonly text: string;
	  })
	| (EventStamp<'delay'> & {
			readonly promiseId: number;
			readonly frameId: number;
			/** The `cons-stream` pair whose cdr the promise is; `null` for a `delay`. */
			readonly pairId: number | null;
	  })
	| (EventStamp<'force'> & {
			readonly promiseId: number;
			readonly memoized: boolean;
			/** The remembered value and its text when `memoized`; otherwise `null` both. */
			readonly value: EnvironmentValue | null;
			readonly text: string | null;
	  })
	| (EventStamp<'remember'> & {
			readonly promiseId: number;
			readonly value: EnvironmentValue;
			readonly text: string;
	  })
	| (EventStamp<'value'> & {
			readonly formIndex: number;
			readonly value: EnvironmentValue;
			readonly text: string;
	  })
	| (EventStamp<'error'> & { readonly failure: FramingFailure });

export default EnvironmentEvent;
