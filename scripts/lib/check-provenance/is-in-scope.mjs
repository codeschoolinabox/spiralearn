/**
 * The provenance check's Select phase (scripts/DOCS.md § Provenance check):
 * whether a path is one the check reads — the files DEV.md § No task references
 * in module docs or code binds. Pure: it reads its argument and changes
 * nothing.
 *
 * A path — repository-relative, `/`-separated, as git names it — is in scope
 * exactly when every one of these holds, each compared case for case:
 *
 * 1. It is `README.md` at the top level; or its first segment is one of
 *    `src`, `scripts`, `eslint-rules`, or its first two are `.claude/hooks`.
 * 2. Outside the top level's `README.md`, its last segment is code — it ends
 *    in `.ts`, `.tsx`, `.js`, `.jsx`, `.mjs`, `.cjs` or `.py` — or a module
 *    document: `README.md`, `DOCS.md`, `notional-machine.md`,
 *    `data-model.md`, or any `.md` file with a segment `ux` above it.
 * 3. No segment contains `deprecated`.
 * 4. It is not under `scripts/lib/check-provenance/`, and its last segment
 *    does not start with `check-provenance` under `scripts/tests/`: those
 *    files quote the patterns they find.
 *
 * Anything else — the empty string included — is out of scope; nothing
 * throws.
 */

/**
 * @param {string} _path
 * @returns {boolean}
 */
export default function isInScope(_path) {
	throw new Error('isInScope: not implemented');
}
