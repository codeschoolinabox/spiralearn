import type SubstitutionFailure from '../../../lib/substituting/types/substitution-failure.js';
import type MachineryDefectKind from '../../types/machinery-defect-kind.js';

/** The error a run ended on: the learner's, or a defect of the machine. */
type SubstitutionError =
	| SubstitutionFailure
	| { readonly kind: MachineryDefectKind; readonly message: string };

export default SubstitutionError;
