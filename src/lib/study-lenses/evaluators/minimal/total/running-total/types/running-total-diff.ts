/**
 * What one `add` changes in the running-total machine's state: the total
 * before it and the total after it, so the change can be undone as well as
 * done.
 */
type RunningTotalDiff = {
	readonly before: number;
	readonly after: number;
};

export default RunningTotalDiff;
