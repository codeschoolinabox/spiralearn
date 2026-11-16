import type Value from '../../evaluating/types/value.js';

import type Closure from './closure.js';
import type PromiseReference from './promise-reference.js';

/**
 * A value of the environment model: the shelf's values, its closures and its
 * promises. The shelf leaves its type parameter to the machine; a promise is
 * not a procedure, but neither carries a tag the shelf knows, so the shelf
 * compares both by identity and writes both through the machine's description.
 */
type EnvironmentValue = Value<Closure | PromiseReference>;

export default EnvironmentValue;
