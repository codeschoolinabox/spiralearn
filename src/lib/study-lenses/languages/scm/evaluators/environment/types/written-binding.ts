import type EnvironmentValue from '../../../lib/framing/types/environment-value.js';

/** One binding of a new frame: its name, its value, and the value's text. */
type WrittenBinding = {
	readonly name: string;
	readonly value: EnvironmentValue;
	readonly text: string;
};

export default WrittenBinding;
