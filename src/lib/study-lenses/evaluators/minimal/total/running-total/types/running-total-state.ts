/** The state of the running-total machine at one step: the sum so far. */
type RunningTotalState = {
	readonly total: number;
};

export default RunningTotalState;
