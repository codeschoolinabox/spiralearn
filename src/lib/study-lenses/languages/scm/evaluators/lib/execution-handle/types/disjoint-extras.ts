import type ReservedHandleKey from './reserved-handle-key.js';

/**
 * Maps every reserved key in an extras object to `never`, so a colliding
 * extra fails to typecheck. Binds literal key sets only.
 */
type DisjointExtras<TExtras> = {
	[K in keyof TExtras]: K extends ReservedHandleKey ? never : TExtras[K];
};

export default DisjointExtras;
