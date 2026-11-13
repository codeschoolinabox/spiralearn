import type { Datum, DatumPath } from '../../reading/types.js';

/** `(quote d)`, or `'d`: a datum that denotes itself once evaluated. */
type QuotationTerm = {
	readonly kind: 'quotation';
	readonly datum: Datum;
	readonly origin: DatumPath | null;
};

export default QuotationTerm;
