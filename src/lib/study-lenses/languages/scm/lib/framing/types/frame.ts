import type EnvironmentValue from './environment-value.js';

/**
 * One frame of an environment: a table of bindings, and the frame it extends.
 * Frozen when it is made: a `define` or a `set!` puts a new frame at the same
 * id rather than write this one.
 */
type Frame = {
	/** Its index in the run's frame store; the global frame is 0. */
	readonly id: number;
	/** The enclosing frame's id, or `null` for the global frame. */
	readonly parent: number | null;
	/** Each name bound here, to its value, on a null-prototype record. */
	readonly bindings: Readonly<Record<string, EnvironmentValue>>;
};

export default Frame;
