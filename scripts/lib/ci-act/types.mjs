/**
 * Single typedef home for the CI dry run's bounded context (see
 * scripts/DOCS.md § CI dry run and scripts/README.md § CI dry run).
 *
 * @typedef {'push' | 'tree'} Mode `push` runs the job on the HEAD clone;
 *   `tree` on a copy of the working tree as it stands.
 *
 * @typedef {object} RunSettings What the dry run pins, whatever the host.
 * @property {string} workflow The workflow file, repo-relative.
 * @property {string} job The job run by name.
 * @property {string} event The event act simulates.
 * @property {string} runnerImage The runner image, named by digest.
 * @property {string} architecture The container architecture, GitHub's.
 *
 * @typedef {{ mode: 'push', actFound: boolean, dockerAnswers: boolean,
 *   headBranch: string | null } | { mode: 'tree', actFound: boolean,
 *   dockerAnswers: boolean }} Probes What the entry learned before the run, as
 *   plain data for the preflight: whether `act --version` and `docker info`
 *   ran and exited 0, and, in push mode only, HEAD's branch (`null` when HEAD
 *   is detached).
 *
 * @typedef {{ ok: true } | { ok: false, failure: string, fix: string }}
 *   PreflightResult Either the run may go on, or what failed and its fix.
 *
 * @typedef {object} HeadClone The staged clone push mode runs on.
 * @property {string} directory Absolute path in the OS temp directory.
 * @property {string} headSha The HEAD recorded before cloning, which the
 *   clone's HEAD matched.
 * @property {string | null} originUrl This repository's `origin` URL, set on
 *   the clone; `null` when there is none (the clone's own is removed).
 *
 * @typedef {{ mode: 'push', headSha: string, hasOrigin: boolean } |
 *   { mode: 'tree' }} BannerFacts What the one banner line reports: in push
 *   mode, the HEAD checked and whether the clone has an `origin`.
 *
 * @typedef {object} ActOutcome How act's process ended.
 * @property {number | null} status Its exit status; `null` when killed.
 * @property {string | null} signal The signal that killed it; `null` when it
 *   exited.
 *
 * @typedef {0 | 1} ActExitCode What act's outcome maps to: `0` the job
 *   passed; `1` act exited nonzero or was killed.
 *
 * @typedef {ActExitCode | 2} ExitCode The dry run's exit: an `ActExitCode`,
 *   or `2` when the preflight or the HEAD clone failed; `1` instead whenever
 *   the run was interrupted, in any phase, whatever failed after it or act's
 *   own status. The interrupt rule is the entry's, not `exitCodeFromAct`'s.
 */

export {};
