/**
 * @file Names what threw — one line for `failure` posts and
 * engine-error messages, shared by the bootstrap, the thread-side
 * transport, the factory, and the fake transport.
 *
 * REALM: both — `bootstrap.ts` (worker side) imports it beside the
 * thread-side callers, so the latch rule applies (README.md § Realms: a
 * file that runs in both realms is latched). It reads the same two
 * globals `default-halt-payload.ts` latches; the bindings cannot be
 * shared because latches are module-private (DOCS.md § Constraints).
 */

export default function describeError(error: unknown): string {
	return error instanceof ERROR
		? `${error.name}: ${error.message}`
		: STRING(error);
}

// WHY at module load: the worker-side caller runs this AFTER the program
// — it names what threw in a `failure` post — so a live read is whatever
// the program left behind (README.md § Realms; DOCS.md § Capture order).
// The instanceof check stays open to a redefined Error[Symbol.hasInstance]
// — named, not closed (README.md § What the rule does not reach).
const ERROR = Error;
const STRING = String;
