/**
 * The path charset (scripts/README.md § Scope of each check, the claims
 * recognition contract's rule 3): letters, digits, `@ . / - _`. The claims
 * check reads a token as path-like only within it, and the entry's Resolve
 * phase asks `git check-ignore` about a missing candidate only within it —
 * it bounds only what git is asked, never what is read on disk
 * (scripts/DOCS.md § Governance checker › Constraints) — one constant, so
 * the two can never drift apart.
 */
const PATH_CHARSET = /^[\w@./-]+$/;

export default PATH_CHARSET;
