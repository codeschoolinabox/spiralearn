#!/usr/bin/env node
/**
 * The governance checker's thin entry (scripts/DOCS.md § Governance checker):
 * `node scripts/check-governance.mjs [--packet] [-- <path>…]`, or
 * `node scripts/check-governance.mjs --migration <src>@<ref> <dest...>`.
 * `--migration` as the first argument selects the loss-lister; otherwise only
 * `--packet`, once, and the paths after `--` are read
 * (`lib/check-governance/checker-args.mjs`), and any other argument before
 * `--` fails closed before Load. Load and Resolve own every filesystem, git
 * and package.json touch; the checks are pure.
 *
 * 1. Load — the working-tree corpus, the corpus at `HEAD` (resolved once to
 *    one commit, which every later `HEAD` read uses), and the changed lines:
 *    git's plumbing diff of the working tree against that commit over the
 *    corpus paths, or the paths given after `--`, plus every line of each
 *    untracked corpus document git lists there.
 * 2. Parse — each document, and each baseline document, once.
 * 3. Resolve — the repo snapshot, the bare citations, the published commands,
 *    and the outlines of the working corpus and of the baseline, each whole,
 *    its links resolved against its own corpus. A candidate is read on disk
 *    only when it stays inside the repository and has no symbolic link among
 *    its leading folders, and asked of `git check-ignore` when missing only
 *    when it also matches `PATH_CHARSET`.
 * 4. Check — links, roster, frontmatter, claims, headings, bare-citations,
 *    not-yet-ruled and published-commands; the stale-pointer checks
 *    (quote-source, quote-orphaned, stub-target, canonical-claim, positional,
 *    self-link) over the outlines; and, only under `--packet`, the review
 *    packet's moved-positional and claim-inbound. The published commands are
 *    listed, never run.
 * 5. Report — exit 1 on any error-severity finding, 0 otherwise.
 *
 * Every git call runs as `git --no-replace-objects -c core.fsmonitor=false …`,
 * its output read whole. Every line the entry prints itself — each
 * `--migration` line and each fail-closed cause — passes the escape step, as
 * the report's do. A fail-closed cause (a refused argument, an unreadable
 * corpus path, a corpus glob that matches nothing, a failed `HEAD` or diff
 * read, any other failure) prints on stderr and exits 1; `--migration` exits
 * 0 on every successful run. Each exit status is set as `process.exitCode`,
 * never by `process.exit()`, so nothing printed is cut off before it drains.
 */

import { execFileSync } from 'node:child_process';
import {
	existsSync,
	lstatSync,
	readFileSync,
	readdirSync,
	statSync,
} from 'node:fs';
import checkBareCitations from './lib/check-governance/bare-citations.mjs';
import checkCanonicalClaims from './lib/check-governance/canonical-claim.mjs';
import parseCheckerArgs from './lib/check-governance/checker-args.mjs';
import listClaimInbound from './lib/check-governance/claim-inbound.mjs';
import checkClaims from './lib/check-governance/claims.mjs';
import isCorpusPath from './lib/check-governance/corpus.mjs';
import isExcludedTree from './lib/check-governance/excluded-tree.mjs';
import extractPublishedCommands from './lib/check-governance/extract-published-commands.mjs';
import findBareCitations from './lib/check-governance/find-bare-citations.mjs';
import checkFrontmatter from './lib/check-governance/frontmatter.mjs';
import globMatch from './lib/check-governance/glob-match.mjs';
import checkHeadings from './lib/check-governance/headings.mjs';
import checkLinks from './lib/check-governance/links.mjs';
import parseMigrationArgs from './lib/check-governance/migration-args.mjs';
import listMovedPositional from './lib/check-governance/moved-positional.mjs';
import checkNotYetRuled from './lib/check-governance/not-yet-ruled.mjs';
import outlineDocuments from './lib/check-governance/outline-documents.mjs';
import parseDocument from './lib/check-governance/parse.mjs';
import PATH_CHARSET from './lib/check-governance/path-charset.mjs';
import checkPositional from './lib/check-governance/positional.mjs';
import presenceDiff from './lib/check-governance/presence-diff.mjs';
import checkPublishedCommands from './lib/check-governance/published-commands.mjs';
import checkQuoteSources from './lib/check-governance/quote-sources.mjs';
import formatReport from './lib/check-governance/report.mjs';
import resolveFrom from './lib/check-governance/resolve-from.mjs';
import checkRoster from './lib/check-governance/roster.mjs';
import checkSelfLinks from './lib/check-governance/self-link.mjs';
import checkStubTargets from './lib/check-governance/stub-target.mjs';
import resolveUtilsAlias from './lib/check-governance/utils-alias.mjs';
import escapeText from './lib/shared/escape-text.mjs';
import parseUnifiedDiff from './lib/shared/parse-unified-diff.mjs';

/** @typedef {import('./lib/check-governance/types.mjs').ChangedLines} ChangedLines */
/** @typedef {import('./lib/check-governance/types.mjs').CorpusDocument} CorpusDocument */
/** @typedef {import('./lib/check-governance/types.mjs').ParsedDocument} ParsedDocument */
/** @typedef {import('./lib/check-governance/types.mjs').RepoSnapshot} RepoSnapshot */

if (process.argv[2] === '--migration') {
	runMigration(process.argv.slice(3));
} else {
	runChecker(process.argv.slice(2));
}

/**
 * @param {string[]} args Everything after the script's path.
 */
function runChecker(args) {
	try {
		// WHY the arguments are read inside the try, before Load: a refused one
		// fails closed through the catch, so no check runs without the flag the
		// author meant.
		const { packet, paths } = parseCheckerArgs(args);

		// 1. Load
		const corpusPaths = loadCorpusPaths();
		const documents = corpusPaths.map(readDocument);
		const head = resolveHead();
		const baselineDocuments = loadBaselineDocuments(head);
		const changedLines = loadChangedLines(
			head,
			paths ?? corpusPaths,
			documents,
		);

		// 2. Parse
		const parsed = documents.map(parseDocument);
		const baselineParsed = baselineDocuments.map(parseDocument);

		// 3. Resolve
		const snapshot = buildSnapshot(parsed);
		const citations = findBareCitations(parsed, changedLines);
		const commands = extractPublishedCommands(parsed, changedLines);
		// WHY each corpus outlined whole, whatever `-- <paths>` says: a link
		// resolves against its own corpus, and a stale pointer goes stale when
		// the text it points at moves, not when its own line does.
		const outlined = outlineDocuments(parsed);
		const baselineOutlined = outlineDocuments(baselineParsed);

		// 4. Check
		const findings = [
			...checkLinks(parsed, snapshot),
			...checkRoster(parsed),
			...checkFrontmatter(documents),
			...checkClaims(parsed, snapshot),
			...checkHeadings(parsed, baselineParsed),
			...checkBareCitations(citations, parsed),
			...checkNotYetRuled(parsed, changedLines),
			...checkPublishedCommands(commands),
			...checkQuoteSources(outlined, baselineOutlined),
			...checkStubTargets(outlined),
			...checkCanonicalClaims(outlined),
			...checkPositional(outlined),
			...checkSelfLinks(outlined),
			...(packet
				? [
						...listMovedPositional(outlined, baselineOutlined),
						...listClaimInbound(outlined, baselineOutlined),
					]
				: []),
		];

		// 5. Report — every path and message already escaped by formatReport.
		const { text, exitCode } = formatReport(findings, corpusPaths);
		console.log(text);
		process.exitCode = exitCode;
	} catch (error) {
		reportFailure(error);
	}
}

/**
 * @param {string[]} args Everything after the `--migration` flag.
 */
function runMigration(args) {
	try {
		const { sourcePath, ref, destinations } = parseMigrationArgs(args);
		const sourceTerms = parseDocument({
			path: sourcePath,
			content: readBlob(ref, sourcePath),
		}).terms;
		const destinationTerms = destinations.flatMap(
			(path) => parseDocument(readDocument(path)).terms,
		);
		const losses = presenceDiff(sourceTerms, destinationTerms);
		const lines =
			losses.length === 0
				? ['no candidate losses']
				: losses.map(
						(loss) =>
							`${loss.kind} "${loss.term}" — ${loss.sourcePath}:${loss.line}`,
					);
		for (const line of lines) console.log(escapeText(line));
		process.exitCode = 0;
	} catch (error) {
		reportFailure(error);
	}
}

/**
 * Load phase: root *.md plus the infrastructure walks, fail-closed — an
 * unreadable path or a glob that matches nothing dies loudly.
 *
 * @returns {string[]} Corpus paths in report order.
 */
function loadCorpusPaths() {
	const rootDocs = readdirSync('.')
		.filter((name) => name.endsWith('.md') && statSync(name).isFile())
		.filter(isCorpusPath)
		.sort();
	const claudeDocs = walkCorpus('.claude');
	const scriptsDocs = walkCorpus('scripts');
	if (rootDocs.length === 0) {
		failClosed('corpus fail-closed: no root *.md found');
	}
	if (claudeDocs.length === 0) {
		failClosed('corpus fail-closed: .claude/**/*.md matched nothing');
	}
	if (scriptsDocs.length === 0) {
		failClosed('corpus fail-closed: scripts/**/*.md matched nothing');
	}
	return [...rootDocs, ...claudeDocs, ...scriptsDocs];
}

/**
 * @param {string} directory
 * @returns {string[]} The directory's corpus documents, sorted.
 */
function walkCorpus(directory) {
	try {
		return walkMarkdown(directory).filter(isCorpusPath).sort();
	} catch (error) {
		return failClosed(
			`corpus fail-closed: infrastructure walk failed: ${String(error)}`,
		);
	}
}

/**
 * @param {string} directory
 * @returns {string[]} Every *.md below it, never descending into an
 *   excluded tree.
 */
function walkMarkdown(directory) {
	/** @type {string[]} */
	const found = [];
	for (const entry of readdirSync(directory, { withFileTypes: true })) {
		const path = `${directory}/${entry.name}`;
		if (entry.isDirectory()) {
			// WHY the walk prunes as well as the classifier rejects: an excluded
			// tree is a whole repo copy, node_modules installed or not — entering
			// it costs thousands of reads, and an unreadable folder inside it would
			// fail the run closed over files that are never corpus.
			if (!isExcludedTree(path)) found.push(...walkMarkdown(path));
		} else if (entry.name.endsWith('.md')) found.push(path);
	}
	return found;
}

/**
 * @param {string} path
 * @returns {CorpusDocument}
 */
function readDocument(path) {
	try {
		return { path, content: readFileSync(path, 'utf8') };
	} catch (error) {
		return failClosed(
			`corpus fail-closed: cannot read ${path}: ${String(error)}`,
		);
	}
}

/**
 * `HEAD` resolved once, so every baseline read and both diff calls see the
 * same commit even if `HEAD` moves while the checker runs. A failed read —
 * a branch with no commit yet included — throws, and fails closed.
 *
 * @returns {string} The commit's full object name.
 */
function resolveHead() {
	return git(['rev-parse', '--verify', 'HEAD']).trim();
}

/**
 * The baseline corpus as it reads at `head` — enumerated from its own tree
 * so documents deleted from the working tree still contribute their
 * headings.
 *
 * @param {string} head
 * @returns {CorpusDocument[]}
 */
function loadBaselineDocuments(head) {
	return git(['ls-tree', '-r', '-z', '--name-only', head])
		.split('\0')
		.filter((path) => path !== '' && isCorpusPath(path))
		.map((path) => ({ path, content: readBlob(head, path) }));
}

/**
 * @param {string} ref
 * @param {string} path
 * @returns {string}
 */
function readBlob(ref, path) {
	return git(['cat-file', 'blob', `${ref}:${path}`]);
}

/**
 * The changed lines: each corpus document's added lines in git's plumbing
 * diff of the working tree against `head` over `paths` (the raw listing and
 * the patch of the same command, paired by the shared unified-diff reading,
 * which throws on a patch it cannot pair), plus every line of each untracked
 * corpus document git lists over `paths`. Literal pathspecs, because a path
 * is a path, never a pattern.
 *
 * @param {string} head
 * @param {string[]} paths
 * @param {CorpusDocument[]} documents
 * @returns {ChangedLines}
 */
function loadChangedLines(head, paths, documents) {
	const listing = git([
		'--literal-pathspecs',
		'diff-index',
		'--raw',
		'-z',
		'--no-renames',
		head,
		'--',
		...paths,
	]);
	const patch = git([
		'--literal-pathspecs',
		'diff-index',
		'-p',
		'-U0',
		'--full-index',
		'--no-color',
		'--no-ext-diff',
		'--no-textconv',
		'--no-renames',
		'--src-prefix=a/',
		'--dst-prefix=b/',
		'--submodule=short',
		head,
		'--',
		...paths,
	]);
	const untracked = git([
		'--literal-pathspecs',
		'ls-files',
		'--others',
		'--exclude-standard',
		'-z',
		'--',
		...paths,
	]).split('\0');

	/** @type {Map<string, string>} */
	const contentByPath = new Map(
		documents.map((doc) => [doc.path, doc.content]),
	);
	/** @type {ChangedLines} */
	const changedLines = {};
	for (const file of parseUnifiedDiff({ listing, patch })) {
		if (!contentByPath.has(file.path) || file.addedLines.length === 0) {
			continue;
		}
		changedLines[file.path] = file.addedLines.map((added) => added.line);
	}
	for (const path of untracked) {
		const content = contentByPath.get(path);
		if (content === undefined) continue;
		changedLines[path] = everyLineOf(content);
	}
	return changedLines;
}

/**
 * @param {string} content
 * @returns {number[]} 1-based, one per line as the shared parse splits them.
 */
function everyLineOf(content) {
	return content.split('\n').map((_line, index) => index + 1);
}

/**
 * Resolve phase: materialize plain data for exactly the targets the parsed
 * documents reference. Over-collection is harmless (an existence probe on a
 * non-path is false); under-collection would read as a false "does not
 * exist". A `.js`/`.jsx` reference exists when its `.ts`/`.tsx` sibling
 * does (the NodeNext import convention). A candidate `isSafeToRead` refuses
 * is neither read nor asked, so it reads as missing and not ignored; a
 * missing one outside `PATH_CHARSET` is not asked, so it reads as not
 * ignored.
 *
 * @param {ParsedDocument[]} parsedDocs
 * @returns {RepoSnapshot}
 */
function buildSnapshot(parsedDocs) {
	/** @type {Record<string, {scripts?: Record<string, string>}>} */
	const packageJson = JSON.parse(readFileSync('package.json', 'utf8'));
	const npmScripts = Object.keys(packageJson.scripts ?? {});
	const binTools = readdirSync('node_modules/.bin');

	/** @type {Set<string>} */
	const candidates = new Set();
	/** @type {Set<string>} */
	const fragmentTargets = new Set();
	/** @type {Set<string>} */
	const globTokens = new Set();

	for (const doc of parsedDocs) {
		for (const link of doc.links) {
			const target = link.target;
			if (/^[a-z][a-z0-9+.-]*:/i.test(target)) continue;
			if (target.startsWith('/') || target.startsWith('#')) continue;
			if (target.includes(' ')) continue;
			const hashAt = target.indexOf('#');
			const relative = hashAt === -1 ? target : target.slice(0, hashAt);
			const resolved = resolveFrom(doc.path, relative);
			candidates.add(resolved);
			if (hashAt !== -1) fragmentTargets.add(resolved);
		}
		for (const token of doc.tokens) {
			for (const word of token.text.split(/\s+/)) {
				if (word === '' || word.startsWith('~') || word.startsWith('/')) {
					continue;
				}
				if (/[*?]/.test(word)) {
					globTokens.add(word);
					continue;
				}
				const aliasTarget = resolveUtilsAlias(word);
				if (aliasTarget !== null) {
					candidates.add(aliasTarget);
					continue;
				}
				if (word.startsWith('./node_modules/')) {
					candidates.add(word.slice(2));
					continue;
				}
				candidates.add(resolveFrom(doc.path, word));
				candidates.add(word);
			}
		}
	}

	const readable = [...candidates].filter((candidate) =>
		isSafeToRead(withoutTrailingSlash(candidate)),
	);

	/** @type {Set<string>} */
	const existingPaths = new Set();
	for (const candidate of readable) {
		const clean = withoutTrailingSlash(candidate);
		if (existsWithSibling(clean)) existingPaths.add(clean);
	}

	/** @type {Record<string, string[] | null>} */
	const headingsByPath = {};
	for (const target of fragmentTargets) {
		const clean = withoutTrailingSlash(target);
		if (!existingPaths.has(clean)) continue;
		headingsByPath[clean] = markdownHeadingsOf(clean);
	}

	const tracked = git(['ls-files', '-z']).split('\0');
	/** @type {Set<string>} */
	const matchingGlobs = new Set();
	for (const pattern of globTokens) {
		if (tracked.some((path) => path !== '' && globMatch(pattern, path))) {
			matchingGlobs.add(pattern);
		}
	}

	// WHY the trailing slash stays: a directory-only .gitignore pattern
	// (`.claude/cache/`) matches a path that does not exist only when git is
	// given that slash — which is every fresh checkout and CI runner.
	// WHY the charset applies only here: it bounds what git is asked, since a
	// NUL in a name would split check-ignore's `-z` record in two; the file
	// system reads a name holding `+` or `%` as written.
	const ignoredPaths = ignoredAmong(
		readable
			.filter(
				(candidate) => !existingPaths.has(withoutTrailingSlash(candidate)),
			)
			.filter((candidate) =>
				PATH_CHARSET.test(withoutTrailingSlash(candidate)),
			),
	);

	return {
		npmScripts,
		binTools,
		existingPaths,
		headingsByPath,
		matchingGlobs,
		ignoredPaths,
	};
}

/**
 * @param {string} path
 * @returns {string}
 */
function withoutTrailingSlash(path) {
	return path.replace(/\/$/, '');
}

/**
 * Whether a candidate may be read on disk — and, when it is missing, asked of
 * `git check-ignore`, if it also matches `PATH_CHARSET`: git ends the whole
 * run with a fatal error on a path outside the repository or beyond a
 * symbolic link, and the existence check would otherwise read outside the
 * repository. The charset is not this bound: it bounds only what git is
 * asked, and `buildSnapshot` applies it there.
 *
 * @param {string} clean A candidate without its trailing slash.
 * @returns {boolean}
 */
function isSafeToRead(clean) {
	return (
		clean !== '' &&
		staysInsideRepository(clean) &&
		!hasLinkedLeadingFolder(clean)
	);
}

/**
 * @param {string} clean
 * @returns {boolean} Not absolute, and no `..` step climbs above the top
 *   level.
 */
function staysInsideRepository(clean) {
	if (clean.startsWith('/')) return false;
	let depth = 0;
	for (const segment of clean.split('/')) {
		if (segment === '..') depth -= 1;
		else if (segment !== '' && segment !== '.') depth += 1;
		if (depth < 0) return false;
	}
	return true;
}

/**
 * @param {string} clean
 * @returns {boolean} Some folder leading to the candidate is a symbolic link.
 */
function hasLinkedLeadingFolder(clean) {
	const folders = clean.split('/').slice(0, -1);
	return folders.some((_folder, index) =>
		isSymbolicLink(folders.slice(0, index + 1).join('/')),
	);
}

/**
 * @param {string} path
 * @returns {boolean}
 */
function isSymbolicLink(path) {
	// WHY a failed lstat reads as no link: the path is missing, or a file
	// stands where a folder would — neither is a link to follow.
	try {
		return lstatSync(path).isSymbolicLink();
	} catch {
		return false;
	}
}

/**
 * Missing candidates that git would ignore — machine-generated artifacts the
 * claims check downgrades to advisory (the named gitignored class). Each
 * path goes to git prefixed `./` and comes back with the prefix stripped:
 * `git check-ignore` refuses `--literal-pathspecs`, and the prefix keeps a
 * path from reading as pathspec magic.
 *
 * @param {string[]} missing
 * @returns {Set<string>}
 */
function ignoredAmong(missing) {
	/** @type {Set<string>} */
	const ignored = new Set();
	if (missing.length === 0) return ignored;
	try {
		const out = git(
			['check-ignore', '--stdin', '-z'],
			missing.map((path) => `./${path}`).join('\0'),
		);
		for (const entry of out.split('\0')) {
			if (entry !== '') {
				ignored.add(withoutTrailingSlash(entry.replace(/^\.\//, '')));
			}
		}
	} catch (error) {
		if (!isCheckIgnoreMiss(error)) throw error;
	}
	return ignored;
}

/**
 * `git check-ignore` exits 1 when NO path is ignored — a normal outcome, not
 * a failure.
 *
 * @param {unknown} error
 * @returns {boolean}
 */
function isCheckIgnoreMiss(error) {
	return (
		typeof error === 'object' &&
		error !== null &&
		'status' in error &&
		error.status === 1
	);
}

/**
 * @param {string} path
 * @returns {boolean}
 */
function existsWithSibling(path) {
	if (existsSync(path)) return true;
	if (path.endsWith('.js')) return existsSync(`${path.slice(0, -3)}.ts`);
	if (path.endsWith('.jsx')) return existsSync(`${path.slice(0, -4)}.tsx`);
	return false;
}

/**
 * @param {string} path
 * @returns {string[] | null}
 */
function markdownHeadingsOf(path) {
	if (!path.endsWith('.md') || !statSync(path).isFile()) return null;
	const parsed = parseDocument({ path, content: readFileSync(path, 'utf8') });
	return parsed.headings.map((heading) => heading.text);
}

/**
 * @param {string[]} args
 * @param {string} [input] Written to git's stdin.
 * @returns {string}
 */
function git(args, input = '') {
	// WHY --no-replace-objects, first because git reads it as a global option:
	// no local replace ref swaps the commit, tree or blob a read at HEAD sees —
	// without it, cat-file, ls-tree and the patch read a replacement while
	// rev-parse still names the original commit, and a replaced blob's patch
	// pairs its original index line with the replacement's lines. WHY
	// core.fsmonitor=false: a repository's configured file-system monitor
	// never runs. WHY maxBuffer Infinity: execFileSync caps output at 1 MiB by
	// default, and a corpus-wide reflow's patch, or a large document at HEAD,
	// would overflow into a false exit 1. WHY stdio pipe: git's stderr is
	// captured into the thrown error's message, so it prints escaped, never
	// raw.
	return execFileSync(
		'git',
		['--no-replace-objects', '-c', 'core.fsmonitor=false', ...args],
		{
			encoding: 'utf8',
			input,
			maxBuffer: Infinity,
			stdio: 'pipe',
		},
	);
}

/**
 * @param {unknown} error
 * @returns {string}
 */
function causeOf(error) {
	return error instanceof Error ? error.message : String(error);
}

/**
 * Stops the run with a fail-closed cause, which the runner's catch prints.
 *
 * @param {string} message
 * @returns {never}
 */
function failClosed(message) {
	throw new Error(message);
}

/**
 * Prints a fail-closed cause, escaped, and sets exit status 1. It sets
 * `process.exitCode` rather than calling `process.exit()`, which would cut
 * off whatever stdout or stderr has not drained yet — a pipe holds 64 KiB.
 *
 * @param {unknown} error
 */
function reportFailure(error) {
	console.error(escapeText(causeOf(error)));
	process.exitCode = 1;
}
