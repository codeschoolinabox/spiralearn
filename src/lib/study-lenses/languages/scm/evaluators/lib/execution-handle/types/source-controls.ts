/**
 * What the extras builder receives: the factory's own teardown door, so a
 * widened control reaches teardown without a live handle.
 */
type SourceControls = {
	readonly cancel: () => void;
};

export default SourceControls;
