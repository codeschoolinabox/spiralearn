/**
 * The reason the make command locks each agent worktree with
 * (scripts/README.md § Agent worktrees, "made"): git then refuses a single
 * `git worktree remove --force` on it. The remove command lifts a lock only
 * where its reason is exactly this text (`judge-remove-facts.mjs`, the
 * `locked` refusal) — one constant, so the two can never drift apart. Git
 * trims a reason's surrounding whitespace, so this text holds none.
 */
const MAKE_LOCK_REASON = 'made by npm run worktree:make';

export default MAKE_LOCK_REASON;
