import type { DatumPath } from '../../reading/types.js';

import type Term from './term.js';

/**
 * A parenthesized expression: a combination, or a special form when its
 * first item names one. Which it is is decided when it is rewritten.
 */
type FormTerm = {
	readonly kind: 'form';
	readonly items: readonly Term[];
	readonly origin: DatumPath | null;
};

export default FormTerm;
