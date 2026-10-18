/**
 * Single typedef home for two bounded contexts: the pre-push hook's (see
 * scripts/DOCS.md § Pre-push hook and scripts/README.md § Pre-push hook) and
 * the push coverage check's, whose typedefs follow the hook's settings below.
 *
 * @typedef {object} PushLine One line of the hook's stdin, as git wrote it.
 * @property {string} localRef `refs/heads/<name>`, `refs/tags/<name>`, what
 *   the pusher typed when git could not expand it (`HEAD~`, an object name), or
 *   `(delete)`.
 * @property {string} localObject The object the remote ref would be set to, a
 *   full object name; all zeros for a deletion.
 * @property {string} remoteRef The remote ref to be updated.
 * @property {string} remoteObject Its object on the remote now; all zeros when
 *   the remote ref does not exist yet.
 *
 * @typedef {object} HeadFacts What the entry read from the pushed repository,
 *   as plain data for the judgement.
 * @property {string} headSha HEAD's commit, a full object name.
 * @property {Readonly<Record<string, string | null>>} commitOf Each
 *   non-deletion local object peeled to its commit; `null` when the peel
 *   finds no commit (the object is not a commit, or not in the store). A
 *   local object missing here is refused, never checked.
 *
 * @typedef {'not-head' | 'not-a-commit' | 'deletion'} RefusalKind Why a push
 *   line does not push HEAD: its commit is not HEAD's, its object names no
 *   commit, or it deletes a remote ref.
 *
 * @typedef {object} Refusal One push line the hook refuses.
 * @property {RefusalKind} kind
 * @property {string} remoteRef The refused line's remote ref.
 * @property {string} failure What is wrong with the line.
 * @property {string} fix What the pusher can do.
 *
 * @typedef {{ kind: 'refused', refusals: Refusal[] } | { kind: 'check',
 *   headSha: string }} PushJudgement What at least one push line and the HEAD
 *   facts come to: at least one refused line, every one named; or every line
 *   pushes HEAD, and the push check runs once, on HEAD's commit. No lines is
 *   decided before the judgement (nothing to push) and never reaches it.
 *
 * @typedef {object} RunLock The run lock's content: who holds it.
 * @property {number} pid The hook's process id.
 * @property {number | null} childGroup The running child's process-group id;
 *   `null` before a child starts. The lock is taken over only when neither
 *   the hook nor this group still runs.
 *
 * @typedef {object} ChildOutcome How a child process (the dry run, or one
 *   fallback step) ended.
 * @property {number | null} status Its exit status; `null` when killed.
 * @property {string | null} signal The signal that killed it; `null` when it
 *   exited.
 *
 * @typedef {'passed' | 'failed' | 'not-run' | 'refused'} DryRunOutcome What
 *   the dry run's outcome means to the hook: exit `0` passed; `1`, any status
 *   it does not name, or a death by signal, failed; `2` not run, so the
 *   fallback runs; `3` refused — HEAD moved after the hook read it, or the hook
 *   asked wrongly — so the push is refused and nothing else runs.
 *
 * @typedef {object} FallbackStep One of ci.yml's `run:` steps, as the
 *   fallback reads and runs it.
 * @property {readonly string[]} command The step's command, split on single
 *   spaces.
 * @property {boolean} blocking `false` exactly where ci.yml marks the step
 *   `continue-on-error: true`.
 *
 * @typedef {object} StepOutcome One fallback step and how it ended.
 * @property {FallbackStep} step
 * @property {ChildOutcome | null} outcome `null` when the step did not run,
 *   because a blocking step before it failed.
 *
 * @typedef {object} FallbackOutcome What the fallback's steps come to.
 * @property {0 | 1} exitCode `0` only when at least one blocking step ran and
 *   every blocking step ran and passed.
 * @property {string[]} summary One line per step, in step order: passed,
 *   failed, failed (not blocking), or not run.
 *
 * @typedef {{ check: 'dry-run' } | { check: 'fallback', nodeVersion: string,
 *   engines: string }} BannerFacts What the hook's banner before the push
 *   check reports: for the dry run, only that the hook runs it (the dry run
 *   names the commit in its own banner); for the fallback, the node it runs on
 *   beside `package.json`'s `engines`, around the fixed words that it is not
 *   the dry run and not a verdict on the push, and that it judges the working
 *   tree, peers' uncommitted work included.
 *
 * @typedef {object} HookSettings What the hook pins. The workflow and the job
 *   it reads its steps from are the dry run's, from
 *   `lib/ci-act/run-settings.mjs`.
 * @property {readonly (readonly string[])[]} excludedCommands The excluded
 *   commands: the `run:` commands the fallback leaves out, each compared whole.
 * @property {number} timeLimitMs The time limit over the whole hook.
 * @property {string} lockPrefix The start of the run lock's file name in the
 *   OS temp directory; the user's id completes it, so there is one lock per
 *   user wherever the temp directory is shared.
 *
 * @typedef {object} ParsedCommit A commit object's parents and raw message.
 * @property {readonly string[]} parents Each parent's full object name; none
 *   for a root commit, two or more for a merge.
 * @property {string} rawMessage The text after the object's headers, before
 *   the commit-message checker's cleaning.
 *
 * @typedef {'off' | 'diff' | 'trace'} SecurityLevel
 *
 * @typedef {{ kind: 'no-settings-line' } | { kind: 'several' } | { kind:
 *   'retired' } | { kind: 'no-level' } | { kind: 'level', level: SecurityLevel
 *   }} DialReading What a body's settings lines say of the commit's security
 *   review: no settings line; more than one; a retired key; a `security:`
 *   value with no level; or its level, `off` where the line has no `security:`
 *   key.
 *
 * @typedef {'PROCEED' | 'CONSIDER' | 'PAUSE'} Verdict
 *
 * @typedef {object} SecurityLine One security review line of a body, with its
 *   extent.
 * @property {'pass' | 'names' | 'other'} kind A pass line; a review line
 *   naming SHAs one by one; or any other form, which covers nothing.
 * @property {'diff' | 'trace'} level
 * @property {readonly string[]} names Each name it holds, lower-cased.
 * @property {boolean} namesRange Whether it names a range of commits.
 * @property {Verdict | null} lastVerdict The last verdict in its extent;
 *   `null` when it holds none, and then it covers nothing.
 * @property {string} text Its first line, as the body holds it.
 *
 * @typedef {{ result: import('../security-trigger/types.mjs').TriggerResult }
 *   | { cause: string }} TriggerReading The trigger's judgement of a commit's
 *   change, or the cause it could not finish.
 *
 * @typedef {object} CommitFacts What the check reads of one commit of the
 *   range, as plain data for the judgement.
 * @property {string} sha Its full object name.
 * @property {string} subject
 * @property {readonly string[]} parents
 * @property {DialReading} dials
 * @property {readonly SecurityLine[]} securityLines
 * @property {TriggerReading | null} trigger `null` where the trigger was not
 *   asked: a commit not at `off`, or a merge.
 *
 * @typedef {{ kind: 'merge' } | { kind: 'no-settings-line' } | { kind:
 *   'several' } | { kind: 'retired' } | { kind: 'no-level' } | { kind: 'fired',
 *   reasons: readonly import('../security-trigger/types.mjs').TriggerReason[]
 *   } | { kind: 'trigger-failed', cause: string }} ListedWhy Why a commit is
 *   listed for the human.
 *
 * @typedef {{ status: 'covered', by: 'pass' | 'names' } | { status: 'unlisted'
 *   } | { status: 'listed', why: ListedWhy } | { status: 'owed', level: 'diff'
 *   | 'trace' }} CoverageStatus A commit's status and why.
 *
 * @typedef {{ sha: string, subject: string } & CoverageStatus} CommitCoverage
 *   One commit of the range and its status.
 *
 * @typedef {object} UncoveringLine A security review line that covers no
 *   commit of the range, with the commit whose body holds it.
 * @property {string} sha
 * @property {string} text
 *
 * @typedef {object} CoverageResult What the range comes to.
 * @property {readonly CommitCoverage[]} commits In the range's order, oldest
 *   first.
 * @property {Readonly<Record<'covered' | 'unlisted' | 'listed' | 'owed',
 *   number>>} counts
 * @property {readonly UncoveringLine[]} uncoveringLines
 *
 * @typedef {object} CoverageRange What the check judged the range between.
 * @property {string} baseRef The base's full ref.
 * @property {string} baseSha The base's commit.
 * @property {string} headSha HEAD's commit.
 *
 * @typedef {0 | 1 | 3} CoverageExitCode The push coverage check's exit: `0`
 *   no commit listed or owed; `1` it could not finish; `3` at least one commit
 *   listed or owed.
 *
 * @typedef {0 | 1 | 2 | 3} ExitCode The hook's exit: `0` the push goes on (the
 *   push check passed, or there was nothing to push); `1` the push check
 *   failed, the time limit was reached, or the hook was interrupted, in any
 *   phase; `2` the hook could not run (a terminal on stdin, a malformed push
 *   line, a failing git call, a pushed repository that is not the scripts' own,
 *   a ci.yml step it cannot read, the run lock held by another push check, or
 *   any error the entry did not expect — it catches every one); `3` the push
 *   was refused (push lines that do not push HEAD, or the dry run's exit `3`).
 *   git aborts the push on any exit but `0`.
 */

export {};
