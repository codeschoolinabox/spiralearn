/**
 * The folders the governance corpus never reaches, each entry with its
 * reason: the corpus walk does not descend into one, and the corpus
 * classifier rejects any path inside one.
 *
 * @param {string} path Repo-relative folder or file path.
 * @returns {boolean} The path is an excluded tree or lies inside one.
 */
export default function isExcludedTree(path) {
	return EXCLUDED_TREES.some(
		(excluded) =>
			path === excluded.path || path.startsWith(`${excluded.path}/`),
	);
}

// WHY no `.worktrees` entry: the walk roots (the root's own *.md, `.claude`,
// `scripts`) never reach it.
const EXCLUDED_TREES = [
	{
		path: '.claude/worktrees',
		reason:
			"the desktop app's repo copies: work in progress, checked in its own tree",
	},
];
