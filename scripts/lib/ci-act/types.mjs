/**
 * Single typedef home for the CI dry run's bounded context (see
 * scripts/DOCS.md § CI dry run and scripts/README.md § CI dry run).
 *
 * @typedef {'push' | 'tree'} Mode `push` runs the job on the HEAD clone;
 *   `tree` on a copy of the working tree as it stands.
 *
 * @typedef {{ mode: 'push', givenCommit: string | null } | { mode: 'tree' }}
 *   Invocation What the command line asks for: the mode, and in push mode the
 *   given commit named by `--head`, as a full object name (`null` when none is
 *   named).
 *
 * @typedef {{ ok: true, invocation: Invocation } | { ok: false,
 *   failure: string, fix: string }} InvocationResult Either the invocation
 *   read from the arguments, or what could not be read (any argument other
 *   than `--tree`, `--head` and the name after it included) and its fix.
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
 * @property {string} headSha The commit checked: the given commit when the
 *   invocation names one, else the HEAD recorded before cloning; the clone's
 *   HEAD matched it.
 * @property {string | null} originUrl This repository's `origin` URL, set on
 *   the clone; `null` when there is none (the clone's own is removed).
 *
 * @typedef {Error & { kind: 'could-not-stage' | 'not-the-given-commit',
 *   fix: string }} StageFailure What Stage throws: an Error whose message is
 *   the cause, marked with its kind, which the entry maps to an exit code
 *   (`could-not-stage` 2, `not-the-given-commit` 3), and its fix. A clone that
 *   is not the given commit names the given commit and the branch's tip.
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
 * @typedef {ActExitCode | 2 | 3} ExitCode The dry run's exit: an
 *   `ActExitCode`; `2` when the preflight failed, or the HEAD clone could not
 *   be made or did not match the recorded HEAD (the dry run could not run
 *   here); `3` when the invocation could not be read, or the HEAD clone is not
 *   the given commit (the caller asked wrongly, or the branch moved). `1`
 *   instead whenever the run was interrupted, in any phase, whatever failed
 *   after it or act's own status. The interrupt rule is the entry's, not
 *   `exitCodeFromAct`'s.
 */

export {};
