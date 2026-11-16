import type EnvironmentMoment from './environment-moment.js';

/**
 * Which events a run emits, as a consumer asks for them: every gate is on
 * unless turned off.
 */
type EnvironmentOptions = { readonly [K in EnvironmentMoment]?: boolean };

export default EnvironmentOptions;
