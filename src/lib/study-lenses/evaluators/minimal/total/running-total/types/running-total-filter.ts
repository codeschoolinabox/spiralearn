/**
 * The running-total machine's event-filtering configuration: one gate per
 * event kind, each on where absent.
 */
type RunningTotalFilter = {
	readonly add?: boolean;
	readonly done?: boolean;
};

export default RunningTotalFilter;
