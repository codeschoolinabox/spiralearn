/**
 * The environment the dry run's own git calls run in (scripts/README.md § CI
 * dry run › Boundary): the given environment without the variables git treats
 * as repository-local — the list `git rev-parse --local-env-vars` prints
 * (`GIT_DIR`, `GIT_INDEX_FILE`, `GIT_WORK_TREE`, `GIT_OBJECT_DIRECTORY`,
 * `GIT_COMMON_DIR` and the rest) — so an inherited value cannot point a clone,
 * rev-parse or remote call at another repository, index or object store. Every
 * other variable is kept. Returns a new object; the given one is not changed.
 */

/**
 * @param {Readonly<Record<string, string | undefined>>} environment
 * @param {readonly string[]} localVariables The names git lists as
 *   repository-local.
 * @returns {Record<string, string | undefined>}
 */
export default function isolateGitEnvironment(environment, localVariables) {
	return Object.fromEntries(
		Object.entries(environment).filter(
			([name]) => !localVariables.includes(name),
		),
	);
}
