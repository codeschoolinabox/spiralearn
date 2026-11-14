/** A run's two bounds, resolved: each the spec's, or its default. */
type RunBounds = {
	readonly seconds: number;
	readonly steps: number;
};

export default RunBounds;
