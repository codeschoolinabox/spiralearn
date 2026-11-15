import type EnvironmentValue from './environment-value.js';

/**
 * A name's value, and where it was found: the first frame up the chain that
 * binds it, `hops` frames from the one it was looked up in — or a primitive,
 * when no frame binds it — or nothing.
 */
type LookUpResult =
	| {
			readonly found: true;
			readonly value: EnvironmentValue;
			/** The frame that binds it, or `null` for a primitive. */
			readonly frameId: number | null;
			readonly hops: number;
	  }
	| { readonly found: false };

export default LookUpResult;
