import type ExactInteger from './exact-integer.js';
import type InexactReal from './inexact-real.js';

/** The numbers the shelf models: exact integers and inexact reals. */
type NumberValue = ExactInteger | InexactReal;

export default NumberValue;
