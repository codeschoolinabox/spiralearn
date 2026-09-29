/**
 * The Stage phase (scripts/DOCS.md § CI dry run): make the HEAD clone of the
 * branch the preflight read. Records HEAD, clones that branch at depth 1 from
 * the repository's local object store into a new directory under the given temp
 * root, checks the clone's HEAD equals the recorded one, and sets the clone's
 * `origin` to the repository's `origin` URL (or removes it when the repository
 * has none). Its git calls run in the isolated git environment, the
 * repository-local list read from `git rev-parse --local-env-vars`. Throws,
 * naming what failed, when any step fails; the partly made directory is
 * removed first.
 *
 * @typedef {import('./types.mjs').HeadClone} HeadClone
 */

/**
 * @param {{ repositoryRoot: string, branch: string, temporaryRoot: string,
 *   environment: Readonly<Record<string, string | undefined>> }} _input
 * @returns {HeadClone}
 */
export default function stageHeadClone(_input) {
	throw new Error('stageHeadClone: not implemented');
}
