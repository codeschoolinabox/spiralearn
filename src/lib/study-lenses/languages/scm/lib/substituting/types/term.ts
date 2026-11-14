import type FormTerm from './form-term.js';
import type NameTerm from './name-term.js';
import type QuotationTerm from './quotation-term.js';
import type ValueTerm from './value-term.js';

/**
 * One expression as the substitution model rewrites it: the reader's datum,
 * with values standing where rewrites have computed them.
 */
type Term = ValueTerm | NameTerm | QuotationTerm | FormTerm;

export default Term;
