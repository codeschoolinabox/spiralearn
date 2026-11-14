import type Shape from '../../../lib/shapes/types/shape.js';

/**
 * The values the lens reads from its configuration, once, at mount: whether
 * shape only starts on, and which shape the picture starts in.
 *
 * @remarks
 * A flat record of primitives, so it is a lens configuration as it stands.
 */
type Settings = {
	/** Whether the picture starts in skeleton mode — the learner's shape only. */
	readonly skeleton: boolean;
	/** The shape the picture starts in. */
	readonly shape: Shape;
};

export default Settings;
