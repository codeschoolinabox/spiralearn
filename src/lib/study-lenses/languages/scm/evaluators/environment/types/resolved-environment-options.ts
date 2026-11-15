import type EnvironmentMoment from './environment-moment.js';

/** The options with every gate stated: the only shape a run reads. */
type ResolvedEnvironmentOptions = {
	readonly [K in EnvironmentMoment]: boolean;
};

export default ResolvedEnvironmentOptions;
