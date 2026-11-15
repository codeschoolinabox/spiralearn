import type FramingFailure from '../../../lib/framing/types/framing-failure.js';
import type MachineryDefectKind from '../../types/machinery-defect-kind.js';

/** The error a run ended on: the learner's, or a defect of the machine. */
type EnvironmentError =
	| FramingFailure
	| { readonly kind: MachineryDefectKind; readonly message: string };

export default EnvironmentError;
