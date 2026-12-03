import eslintConfigPrettier from 'eslint-config-prettier';
import eslintPluginBoundaries from 'eslint-plugin-boundaries';
import eslintPluginFunctional from 'eslint-plugin-functional';
import eslintPluginImport from 'eslint-plugin-import';
import * as mdx from 'eslint-plugin-mdx';
import eslintPluginSecurity from 'eslint-plugin-security';
import eslintPluginSonarJS from 'eslint-plugin-sonarjs';
import eslintComments from '@eslint-community/eslint-plugin-eslint-comments';
import { includeIgnoreFile } from '@eslint/compat';
import eslintPluginUnicorn from 'eslint-plugin-unicorn';
import tseslint from 'typescript-eslint';
import vitest from '@vitest/eslint-plugin';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import noIterableSpread from './eslint-rules/no-iterable-spread.mjs';

// Lint keeps the bug-catchers and drops pure-shape rules, the human's rule: a
// shape rule stays only where its fixer is safe and agents follow
// it unprompted, and eslint.fix.config.mjs fixes it in the static gate. Cold-
// start agents paid a fix round trip on correct code for every other shape
// rule. From the unicorn and sonarjs recommended sets, a rule survives if its
// plugin types it `problem`, or it is on the list below: the `suggestion`-typed
// rules that still catch a defect (a dead store, a fallthrough, a swallowed
// exception, a skipped test).
const BUG_CATCHING_SUGGESTIONS = new Set([
	'sonarjs/argument-type',
	'sonarjs/arguments-order',
	'sonarjs/assertions-in-tests',
	'sonarjs/block-scoped-var',
	'sonarjs/chai-determinate-assertion',
	'sonarjs/deprecation',
	'sonarjs/duplicates-in-character-class',
	'sonarjs/function-inside-loop',
	'sonarjs/future-reserved-words',
	'sonarjs/index-of-compare-to-positive-number',
	'sonarjs/inverted-assertion-arguments',
	'sonarjs/label-position',
	'sonarjs/misplaced-loop-counter',
	'sonarjs/no-array-delete',
	'sonarjs/no-associative-arrays',
	'sonarjs/no-async-constructor',
	'sonarjs/no-case-label-in-switch',
	'sonarjs/no-code-after-done',
	'sonarjs/no-dead-store',
	'sonarjs/no-duplicated-branches',
	'sonarjs/no-empty-after-reluctant',
	'sonarjs/no-empty-group',
	'sonarjs/no-empty-test-file',
	'sonarjs/no-equals-in-for-termination',
	'sonarjs/no-fallthrough',
	'sonarjs/no-global-this',
	'sonarjs/no-gratuitous-expressions',
	'sonarjs/no-identical-functions',
	'sonarjs/no-ignored-exceptions',
	'sonarjs/no-implicit-global',
	'sonarjs/no-in-misuse',
	'sonarjs/no-incomplete-assertions',
	'sonarjs/no-internal-api-use',
	'sonarjs/no-invariant-returns',
	'sonarjs/no-misleading-array-reverse',
	'sonarjs/no-nested-assignment',
	'sonarjs/no-primitive-wrappers',
	'sonarjs/no-redundant-assignments',
	'sonarjs/no-same-line-conditional',
	'sonarjs/no-skipped-tests',
	'sonarjs/no-table-as-layout',
	'sonarjs/no-unenclosed-multiline-block',
	'sonarjs/no-uniq-key',
	'sonarjs/no-unused-collection',
	'sonarjs/no-useless-catch',
	'sonarjs/object-alt-content',
	'sonarjs/stable-tests',
	'sonarjs/test-check-exception',
	'sonarjs/unused-import',
	'sonarjs/unused-named-groups',
	'sonarjs/updated-loop-counter',
	'sonarjs/void-use',
	'unicorn/no-abusive-eslint-disable',
	'unicorn/no-array-method-this-argument',
	'unicorn/no-await-in-promise-methods',
	'unicorn/no-empty-file',
	'unicorn/no-process-exit',
	'unicorn/no-single-promise-in-promise-methods',
	'unicorn/no-static-only-class',
	'unicorn/no-this-assignment',
	'unicorn/no-unnecessary-await',
	'unicorn/no-useless-spread',
	'unicorn/prefer-type-error',
	'unicorn/require-array-join-separator',
	'unicorn/throw-new-error',
]);
// Typed `problem`, but firing on correct code: a point-free `.map(fn)` call,
// and a deliberate `_x` discard
// (`@typescript-eslint/no-unused-vars` already reads its `^_` pattern).
const FIRES_ON_CORRECT_CODE = new Set([
	'unicorn/no-array-callback-reference',
	'sonarjs/no-unused-vars',
]);
// Shape rules kept anyway, because eslint-disable comments in the tree name
// them (scm test files among them). Dropping one would turn its comments into
// unused-directive errors (Zone 2d). They can go once those comments are gone.
const SHAPE_KEPT_FOR_IN_TREE_DISABLES = new Set([
	'unicorn/no-useless-undefined',
	'unicorn/prefer-structured-clone',
	'unicorn/relative-url-style',
	'sonarjs/no-duplicate-string',
]);
// Test files that held an `if` directly in a test body when
// `vitest/no-conditional-in-test` arrived: exempt, so the rule
// blocks new ones without editing peers' files. A file leaves the list once its
// `if`s are gone.
const CONDITIONAL_IN_TEST_PREEXISTING = [
	'scripts/tests/make-worktree-notice.test.ts',
	'src/lib/study-lenses/evaluators-deprecated/danger/tests/index.test.ts',
	'src/lib/study-lenses/languages/js/evaluators/intercept/tests/create-intercept-handle.test.ts',
	'src/lib/study-lenses/languages/js/evaluators/intercept/tests/sandbox-flow-probe.claude-delete-if-stale.browser.test.ts',
	'src/lib/study-lenses/languages/js/lib/distilling/tests/assemble-parse-facts.test.ts',
	'src/lib/study-lenses/languages/js/lib/questioning/socratizing/tests/analyze-micro-decisions.test.ts',
	'src/lib/study-lenses/languages/js/lib/scoping/tests/derive-scope-usage.test.ts',
	'src/lib/study-lenses/languages/scm/evaluators/substitution/tests/create-source.test.ts',
	'src/lib/study-lenses/languages/scm/evaluators/substitution/tests/index.test.ts',
	'src/lib/study-lenses/languages/scm/lenses/sandbox/tests/harness-controls.test.tsx',
	'src/lib/study-lenses/languages/scm/lib/shapes/translate-path.test.ts',
	'src/lib/study-lenses/languages/scm/lib/substituting/tests/rewrite-redex.test.ts',
	'src/lib/study-lenses/languages/scm/lib/substituting/tests/step.test.ts',
	'src/lib/study-lenses/lib/local-llm/tests/classify-load-error.test.ts',
	'src/lib/study-lenses/lib/local-llm/tests/make-local-llm.test.ts',
	'src/lib/study-lenses/orchestrate/level-ui/tests/index.test.tsx',
	'src/lib/study-lenses/orchestrate/lib/marking/tests/derive-assessments.test.ts',
	'src/lib/study-lenses/orchestrate/phases-panel/tests/index.test.tsx',
	'src/lib/study-lenses/orchestrate/rail/tests/index.test.tsx',
	'src/lib/study-lenses/orchestrate/tests/index.test.tsx',
];
const keepsBugCatchers = (plugin, prefix, recommended) =>
	Object.fromEntries(
		Object.entries(recommended).filter(([id]) => {
			const rule = plugin.rules[id.slice(prefix.length + 1)];
			return (
				!FIRES_ON_CORRECT_CODE.has(id) &&
				(rule?.meta?.type === 'problem' ||
					BUG_CATCHING_SUGGESTIONS.has(id) ||
					SHAPE_KEPT_FOR_IN_TREE_DISABLES.has(id))
			);
		}),
	);

// The study-lenses package's regions (DEV.md § Module Boundaries). Tier 1 of
// the boundary rule: a region may depend on a sibling's public surface
// (index.ts, types.ts or a file of its types/) and never on its lib/
// internals — nor on any shelf
// inside it, a lib/ or a components/ at any depth (up-or-across, the package
// README's glossary; the human's rule). The generic shelf lib/ and the
// package's components/ are shelves themselves: their leaves are public by
// definition to the regions that may import them, and only a member's own
// nested shelf is private. components/ is a region, the human's rule. Each
// language is a region of its own: one per directory under the axis
// evaluators/, named in full, and one per directory left under languages/,
// which the axes evaluators/ and embodiments/ replace. Each notation — an
// embodiment module's directory, inside its language's folder under the axis
// embodiments/ — is a region too.
//
// The notations, each with its module's id — its path under embodiments/,
// its folders joined by ':' — that path, the languages under evaluators/
// whose programs it produces and the notations it has a declared edge to, by
// id: a notation imports those and no other language or notation.
const STUDY_LENSES_NOTATIONS = [
	{ id: 'text:txt', path: 'text/txt', languages: ['text'], notations: [] },
	{
		id: 'markdown:md',
		path: 'markdown/md',
		languages: ['markdown'],
		notations: [],
	},
	{ id: 'iota:iota', path: 'iota/iota', languages: ['iota'], notations: [] },
	{
		id: 'lambda-calculus:lc',
		path: 'lambda-calculus/lc',
		languages: ['lambda-calculus'],
		notations: [],
	},
	{
		id: 'scheme:scm',
		path: 'scheme/scm',
		languages: ['scheme'],
		notations: [],
	},
	{ id: 'python:py', path: 'python/py', languages: ['python'], notations: [] },
	{
		id: 'python:hy',
		path: 'python/hy',
		languages: ['python'],
		notations: ['python:py'],
	},
	{
		id: 'javascript:js',
		path: 'javascript/js',
		languages: ['javascript'],
		notations: [],
	},
	{
		id: 'minimal:minimal',
		path: 'minimal/minimal',
		languages: ['minimal'],
		notations: [],
	},
	{
		id: 'minimal:bare',
		path: 'minimal/bare',
		languages: ['minimal'],
		notations: [],
	},
	{
		id: 'minimal:commas',
		path: 'minimal/commas',
		languages: ['minimal'],
		notations: [],
	},
];
// What a language's folder under embodiments/ holds beside its modules, by
// directory name: its snippet type and the catalogs several of its modules
// share. They are that language's, so no other language's notation imports
// them; a module's directory never takes one of these names.
const STUDY_LENSES_LANGUAGE_FOLDER_SHARED = ['types', 'catalogs'];
// The language folders of the axis embodiments/, read off the notations'
// paths.
const STUDY_LENSES_LANGUAGE_FOLDERS = [
	...new Set(
		STUDY_LENSES_NOTATIONS.map((notation) => notation.path.split('/')[0]),
	),
];
const STUDY_LENSES_REGIONS = [
	'contracts',
	'lenses',
	'languages/js',
	'languages/scm',
	'evaluators/text',
	'evaluators/markdown',
	'evaluators/iota',
	'evaluators/lambda-calculus',
	'evaluators/scheme',
	'evaluators/javascript',
	'evaluators/python',
	'evaluators/minimal',
	...STUDY_LENSES_NOTATIONS.map((notation) => `embodiments/${notation.path}`),
	'orchestrate',
	'lib',
	'components',
];
// The package's top-level directories that hold code a contract may not
// import: every one but contracts/ itself and evaluators-deprecated/, which no
// zone names.
const STUDY_LENSES_OUTSIDE_CONTRACTS = [
	'lenses',
	'languages',
	'evaluators',
	'embodiments',
	'orchestrate',
	'lib',
	'components',
];
// The two shelf names, and the regions that are shelves at their top.
const STUDY_LENSES_SHELVES = ['lib', 'components'];
// The package's components/ edges, the human's rule (DEV.md § Module
// Boundaries): contracts/ imports only contracts/ and a lib/ holds no React,
// so neither imports components/; a component the orchestrator and the lenses
// share knows no language and no lens, so it imports only lib/ and contracts/.
const STUDY_LENSES_COMPONENTS_REFUSED_TO = ['contracts', 'lib'];
const STUDY_LENSES_COMPONENTS_REFUSES = [
	'lenses',
	'languages',
	'evaluators',
	'embodiments',
	'orchestrate',
];
// The languages. Tier 2: a language left under languages/ never imports
// another language, nor another it. Two languages under evaluators/ import
// each other's files — an evaluator any evaluator, at any depth — but never a
// shelf inside one another, which tier 1 refuses as between any two regions.
const STUDY_LENSES_LANGUAGES = [
	'languages/js',
	'languages/scm',
	'evaluators/text',
	'evaluators/markdown',
	'evaluators/iota',
	'evaluators/lambda-calculus',
	'evaluators/scheme',
	'evaluators/javascript',
	'evaluators/python',
	'evaluators/minimal',
];
// Leaves of a language's lib/ that a region outside the language still
// consumes — keyed by leaf, naming the regions permitted to consume it, each
// an exception a Phase 0 retires: orchestrate/ imports distilling/. Drop a
// region from a leaf's list the day its import goes, and tier 1 closes over
// that pair; every other region is already held to it.
const STUDY_LENSES_LIB_EXCEPTIONS = {
	'languages/js': {
		distilling: ['orchestrate'],
	},
};
// Reaches down into a shelf inside one region that the human has ruled, each
// an exact edge: the importing module's directory — its files and its tests —
// and the one file it may take. The zones see only reaches between regions;
// the shelf test (eslint-rules/tests/study-lenses-shelves.test.ts) reads this
// list, lets each edge through, and fails on a listed edge no import uses. The
// Scheme embodiment publishes the program's tokens, and scan.js is their only
// producer (the human's rule; languages/scm/lib/lib/README.md § One
// consumer outside this region, by ruling).
const STUDY_LENSES_SHELF_EDGE_EXCEPTIONS = [
	{
		importer: 'languages/scm/embodiments/scm',
		target: 'languages/scm/lib/lib/lexing/scan.js',
	},
];
// The zones' paths are anchored to this file's directory, not to the cwd
// eslint happens to be run from (an editor, CI).
const STUDY_LENSES_BASE = path.dirname(fileURLToPath(import.meta.url));
const isStudyLensesLanguage = (region) =>
	STUDY_LENSES_LANGUAGES.includes(region);
// Whether tier 2 refuses the pair whole: two languages, one of them left under
// languages/.
const isStudyLensesLanguagePairRefused = (from, target) =>
	from !== target &&
	isStudyLensesLanguage(from) &&
	isStudyLensesLanguage(target) &&
	!(from.startsWith('evaluators/') && target.startsWith('evaluators/'));
// The languages of the axis evaluators/, by directory name: what a notation is
// held to. A language left under languages/ joins no notation zone.
const STUDY_LENSES_PL_LANGUAGES = STUDY_LENSES_LANGUAGES.filter((region) =>
	region.startsWith('evaluators/'),
).map((region) => region.slice('evaluators/'.length));
// What one language's folder under embodiments/ shares among its own modules.
const studyLensesSharedGlobs = (folder) =>
	STUDY_LENSES_LANGUAGE_FOLDER_SHARED.map(
		(directory) =>
			`./src/lib/study-lenses/embodiments/${folder}/${directory}/**/*`,
	);
// Every shelf inside a region, at any depth; inside a region that is itself a
// shelf, only its members' own shelves.
const studyLensesShelfGlobs = (region) =>
	STUDY_LENSES_SHELVES.map((shelf) =>
		STUDY_LENSES_SHELVES.includes(region)
			? `./src/lib/study-lenses/${region}/*/**/${shelf}/**/*`
			: `./src/lib/study-lenses/${region}/**/${shelf}/**/*`,
	);
// The shelf test (eslint-rules/tests/study-lenses-shelves.test.ts) reads the
// same region list and exceptions the zones below are generated from.
export {
	STUDY_LENSES_LANGUAGE_FOLDER_SHARED,
	STUDY_LENSES_LIB_EXCEPTIONS,
	STUDY_LENSES_NOTATIONS,
	STUDY_LENSES_REGIONS,
	STUDY_LENSES_SHELF_EDGE_EXCEPTIONS,
};

export default tseslint.config(
	// =========================================================================
	// Global ignores
	// =========================================================================
	// Whatever git ignores, ESLint ignores too — generated bundles above all
	// (the engine's classic-worker test bundle, the scm reading sandbox's).
	includeIgnoreFile(
		path.join(path.dirname(fileURLToPath(import.meta.url)), '.gitignore'),
		'.gitignore',
	),
	{
		ignores: [
			'node_modules/',
			'.husky/',
			'build/',
			'.docusaurus/',
			'**/*.d.ts',
			// Vendored legacy JS library — not our code
			'src/lib/sl-trace-js-aran-legacy/src/record/legacy-aran-trace/**',
			// Test snippet JS files — exercise inputs, not source code
			'src/lib/sl-trace-js-aran-legacy/src/record/tests/test-snippets/**',
			// The deprecated trees (src/lib/embody--deprecated/ and
			// src/lib/study-lenses--deprecated-architecture/) are kept on disk
			// for reference and held to no lint standard. The same glob keeps
			// them out of tsconfig's include set and the vitest unit project;
			// files src/pages/ still imports are type-checked through that
			// import, and the browser project runs their browser tests locally; no
			// CI step tests these trees.
			'src/lib/*--deprecated*/**',
			// The archive the glob below names: a byte-frozen copy of a disposable
			// bench (not a git repo), so documents can cite an immutable source,
			// plus the files kept out of the Scheme lens module
			// (`not-migrated/`). An archive is not edited, so it is
			// not held to lint standard, and it should not be: what it records is
			// what was written, warts included. Neither tree is in tsconfig's
			// project either, so type-aware rules cannot parse them at all. See its
			// README.md files.
			'.planning-handoffs/scheme-lens-migration/{bench,not-migrated}/**',
			// Test fixtures are intentional inputs (some malformed, some
			// using legacy syntax) — ESLint rules don't apply to them.
			'**/tests/fixtures/**',
			// Deprecated curriculum tree (per README: unrouted in
			// docusaurus.config.ts; do not add new content). Files here
			// teach JS concepts (e.g. 'declaring-and-initializing.js'
			// using `let`) — ESLint autofix is pedagogically wrong.
			// Mirrors the .prettierignore exclusion.
			'spiralearn/welcome-to-programming/**',
			// The remark plugin's fixtures contain pedagogical snippets used as
			// test inputs (single-line `let x = 1;` to demonstrate the
			// 'declare' concept). Autofix to const defeats the demo.
			'spiralearn/sandbox--pre-migration/plugin-fixtures/**',
			// Per-package scaffolding
			'src/lib/*/node_modules/**',
			'src/lib/*/dist/**',
			'src/lib/*/docs/**',
			// Directories on the package's earlier model, which may be broken and gate nothing.
			// Each is left out of type-checking, linting and the unit project, in the
			// same lines and order in tsconfig.json, eslint.config.mjs and
			// vitest.workspace.ts; a directory on the language-agnostic model has no block here.
			// The JavaScript language directory.
			'src/lib/study-lenses/languages/js/**',
			// The Scheme language directory.
			'src/lib/study-lenses/languages/scm/**',
			// The lenses' shared helpers.
			'src/lib/study-lenses/lenses/lib/**',
			// The parsons lens.
			'src/lib/study-lenses/lenses/parsons/**',
			// The writeme lens.
			'src/lib/study-lenses/lenses/writeme/**',
			// The orchestrator's own files.
			'src/lib/study-lenses/orchestrate/*.ts',
			'src/lib/study-lenses/orchestrate/*.tsx',
			// The orchestrator's editor.
			'src/lib/study-lenses/orchestrate/editor/**',
			// The orchestrator's event bus.
			'src/lib/study-lenses/orchestrate/event-bus/**',
			// The orchestrator's generator.
			'src/lib/study-lenses/orchestrate/generator/**',
			// The orchestrator's guide.
			'src/lib/study-lenses/orchestrate/guide/**',
			// The orchestrator's level controls.
			'src/lib/study-lenses/orchestrate/level-ui/**',
			// The orchestrator's helpers.
			'src/lib/study-lenses/orchestrate/lib/**',
			// The orchestrator's phases panel.
			'src/lib/study-lenses/orchestrate/phases-panel/**',
			// The orchestrator's rail.
			'src/lib/study-lenses/orchestrate/rail/**',
			// The orchestrator's tests.
			'src/lib/study-lenses/orchestrate/tests/**',
			// The deprecated evaluators.
			'src/lib/study-lenses/evaluators-deprecated/**',
			// The engine gate page.
			'src/pages/engine-script-axis-gate.tsx',
			// The see-the-tree preview page.
			'src/pages/see-the-tree-preview.tsx',
			// The slot-fill preview page.
			'src/pages/slot-fill-preview.tsx',
		],
	},

	// =========================================================================
	// Zone 1: Curriculum JS content (permissive)
	// =========================================================================
	{
		files: ['**/*.js', '**/*.mjs', '**/*.jsx'],
		languageOptions: {
			ecmaVersion: 'latest',
			sourceType: 'module',
			globals: {
				// Browser globals (study content uses alert/prompt/document)
				console: 'readonly',
				alert: 'readonly',
				confirm: 'readonly',
				prompt: 'readonly',
				document: 'readonly',
				window: 'readonly',
				// Node globals
				process: 'readonly',
				__dirname: 'readonly',
				__filename: 'readonly',
			},
		},
		rules: {
			'no-undef': 'error',
			'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
			'no-console': 'off',
			'no-debugger': 'warn',
			'no-var': 'error',
			'prefer-const': 'warn',
			eqeqeq: ['error', 'always'],
			'no-duplicate-imports': 'error',
		},
	},

	// =========================================================================
	// Zone 1b: MDX files
	// =========================================================================
	{
		...mdx.flat,
		processor: mdx.createRemarkProcessor({
			lintCodeBlocks: true,
		}),
	},
	{
		...mdx.flatCodeBlocks,
		rules: {
			...mdx.flatCodeBlocks.rules,
			'no-var': 'error',
			'prefer-const': 'warn',
			'no-unused-vars': 'off', // code blocks are often partial examples
		},
	},

	// =========================================================================
	// Zone 2: Base TypeScript configs for all of src/
	// =========================================================================
	...tseslint.configs.recommended.map((config) => ({
		...config,
		files: ['src/**/*.ts', 'src/**/*.tsx'],
	})),
	// Repo tooling tests (scripts/**, eslint-rules/**) carry TS syntax espree
	// cannot parse; non-type-checked TS parsing only — `npm run
	// typecheck:scripts` owns the type gate for scripts/.
	...tseslint.configs.recommended.map((config) => ({
		...config,
		files: ['scripts/**/*.ts', 'eslint-rules/**/*.ts'],
	})),
	...tseslint.configs.recommendedTypeChecked.map((config) => ({
		...config,
		files: ['src/**/*.ts', 'src/**/*.tsx'],
	})),

	// =========================================================================
	// Zone 2b: Strict shared rules for all src/ TypeScript
	// =========================================================================
	{
		files: ['src/**/*.ts', 'src/**/*.tsx'],
		plugins: {
			boundaries: eslintPluginBoundaries,
			import: eslintPluginImport,
			functional: eslintPluginFunctional,
			unicorn: eslintPluginUnicorn,
			sonarjs: eslintPluginSonarJS,
			security: eslintPluginSecurity,
			// `local` is defined here, for all of src/, because
			// `no-iterable-spread` guards the whole bundled tree — utils/,
			// embody/ and plugins/ included, not just study-lenses/.
			local: {
				rules: {
					'no-iterable-spread': noIterableSpread,
				},
			},
		},
		languageOptions: {
			parserOptions: {
				project: './tsconfig.json',
			},
		},
		settings: {
			'import/resolver': {
				typescript: {
					alwaysTryTypes: true,
				},
			},
		},
		rules: {
			// --- TypeScript ---
			'@typescript-eslint/no-unused-vars': [
				'error',
				{ argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
			],
			'@typescript-eslint/explicit-function-return-type': 'off',
			'@typescript-eslint/explicit-module-boundary-types': 'off',
			'@typescript-eslint/no-explicit-any': 'warn',
			'@typescript-eslint/no-unsafe-assignment': 'warn',
			'@typescript-eslint/no-unsafe-call': 'warn',
			'@typescript-eslint/no-unsafe-member-access': 'warn',
			'@typescript-eslint/no-unsafe-return': 'warn',
			'@typescript-eslint/prefer-readonly-parameter-types': 'off',
			'@typescript-eslint/restrict-template-expressions': 'warn',
			'@typescript-eslint/prefer-nullish-coalescing': 'off',
			'@typescript-eslint/no-non-null-assertion': 'warn',
			'@typescript-eslint/consistent-type-definitions': ['error', 'type'],
			'@typescript-eslint/no-shadow': 'error',

			// --- Import rules ---
			'import/extensions': 'off',
			'import/order': [
				'error',
				{
					groups: [
						'builtin',
						'external',
						'internal',
						'parent',
						'sibling',
						'index',
					],
					'newlines-between': 'always',
					alphabetize: { order: 'asc' },
				},
			],
			'import/no-named-export': 'error',
			'import/prefer-default-export': 'off',

			// --- Functional programming ---
			'functional/no-this-expressions': 'error',
			'functional/no-classes': 'error',
			'functional/immutable-data': [
				'warn',
				// `**.current` exempts React ref (and ref-like) writes —
				// `ref.current = x` is idiomatic and unavoidable — while the rule
				// still catches every other mutation, in .ts and .tsx alike.
				{ ignoreAccessorPattern: ['module.exports', '**.current'] },
			],
			// OFF, not warn: this rule's autofixer adds `readonly` /
			// `ReadonlyArray` / `ReadonlyMap` to mutated locals, which breaks
			// typecheck. `--fix` applies fixers regardless of severity — so
			// `warn` does NOT disarm it (a `warn` here is exactly what caused
			// the 124-error autofix cascade). `off` is the only setting that
			// stops the autofix. The pre-commit hook only checks formatting;
			// never add a linter `--fix` to it.
			'functional/prefer-readonly-type': 'off',
			'functional/no-let': 'off',
			'functional/no-loop-statements': 'off',
			'functional/no-mixed-types': 'off',

			// --- Naming ---
			'unicorn/filename-case': ['error', { case: 'kebabCase' }],

			// --- General rules ---
			'no-console': 'off',
			'no-debugger': 'error',
			'prefer-const': 'error',
			'no-var': 'error',
			'object-shorthand': 'error',
			'prefer-template': 'error',
			'no-param-reassign': 'error',
			'no-shadow': 'off',
			'no-invalid-this': 'error',
			// A convention more than a shape: the fixer rewrites only a block
			// holding one `return`; a longer body is a named function by hand.
			'arrow-body-style': ['error', 'never'],

			// --- Unicorn (bug-catchers only, see BUG_CATCHING_SUGGESTIONS) ---
			...keepsBugCatchers(
				eslintPluginUnicorn,
				'unicorn',
				eslintPluginUnicorn.configs.recommended.rules,
			),
			// The hazard `local/no-iterable-spread` exists to catch, from the
			// detection side. `prefer-spread` is its mirror image: it fires
			// ONLY on `Array.from(x)`, never on a raw `[...x]`, so it reported
			// the correct form as the violation and its auto-fix rewrote
			// working code into the bug. Off, and the local rule does the real
			// work — the two are a pair, not alternatives.
			'local/no-iterable-spread': 'error',

			// `prefer-spread`: OFF for bundled source, and this one is a
			// correctness rule rather than a style preference. The
			// Docusaurus/Babel browser pipeline compiles spread in loose mode
			// to `[].concat(x)`, which WRAPS a non-array iterable instead of
			// draining it — so `[...someSet]`, `[...someMap]` and
			// `[...someIterator]` all silently produce a one-element array in
			// the shipped site while staying correct under vitest (esbuild),
			// tsc and jsdom. `Array.from` survives the transpile, so this rule
			// was reporting the CORRECT form as the violation, and its
			// auto-fix rewrote working code into the bug. That has cost this
			// repo two production defects: the event-bus dispatch snapshot
			// and the tokens fact stage, which
			// reported `ok` for source that does not lex because the wrapped
			// tokenizer never ran and so never threw. Turning it off is what
			// stops a third.
			'unicorn/prefer-spread': 'off',
			'unicorn/no-null': 'off',

			// --- SonarJS (bug-catchers only, see BUG_CATCHING_SUGGESTIONS) ---
			...keepsBugCatchers(
				eslintPluginSonarJS,
				'sonarjs',
				eslintPluginSonarJS.configs.recommended.rules,
			),
			// Downgraded: metadata-heavy modules (socratizing analyzers,
			// CodeQuestion configs) intentionally repeat tag literals
			// ('micro-decision', category names, feature names) inline
			// for self-documenting data definitions. Extracting to
			// constants scatters what should read as a single record.
			'sonarjs/no-duplicate-string': 'warn',
			// Outside the recommended set: catch a defect, so enabled by name.
			'sonarjs/values-not-convertible-to-numbers': 'error',
			'sonarjs/useless-string-operation': 'error',
			'sonarjs/strings-comparison': 'error',
			'sonarjs/non-number-in-arithmetic-expression': 'error',
			'sonarjs/no-unused-function-argument': 'error',
			'sonarjs/no-incorrect-string-concat': 'error',
			'sonarjs/no-inconsistent-returns': 'error',
			'sonarjs/no-function-declaration-in-block': 'error',
			'sonarjs/no-for-in-iterable': 'error',
			'sonarjs/no-built-in-override': 'error',
			// Validators legitimately return 'true | Violation' (predicate
			// pattern: true means valid, Violation object means invalid
			// with details). The rule forbids this and would require
			// wrapping everything in Result-like objects — over-engineering
			// for what's already a clear, narrow union.
			'sonarjs/function-return-type': 'off',
			// '=== undefined' on T|undefined unions is idiomatic TypeScript;
			// sonarjs flags it as a 'different types comparison' but the
			// runtime check is exactly the point of optional typing.
			'sonarjs/different-types-comparison': 'off',

			// --- Banned syntax patterns ---
			'no-restricted-syntax': [
				'error',
				{
					selector: 'SwitchStatement',
					message:
						'Switch statements are not allowed. Use if-else or lookup objects.',
				},
				{
					selector: 'ImportDeclaration[source.value=/\\.ts$/]',
					message:
						'Do not use .ts extension in imports. Use .js for TypeScript ESM.',
				},
			],

			// --- Security ---
			'security/detect-object-injection': 'off',
			'security/detect-non-literal-require': 'warn',
			'security/detect-eval-with-expression': 'warn',

			// --- Comments (autofixed by eslint.fix.config.mjs) ---
			'spaced-comment': [
				'error',
				'always',
				{ exceptions: ['-', '=', '*', '/'] },
			],
		},
	},

	// =========================================================================
	// Zone 2c: study-lenses region boundaries — three tiers
	// =========================================================================
	// Tier 1: a region may depend on a sibling's public surface (index.ts,
	// types.ts or a file of its types/) but never reach into its lib/
	// internals, nor into any lib/ or
	// components/ nested inside it. Tier 2: a language left under languages/
	// never imports another language, nor another it; two languages under
	// evaluators/ are held by tier 1 alone, so an evaluator imports any
	// evaluator, of any language and at any depth, and never a shelf inside
	// another language. The package's components/ zones follow the edges
	// above. Scoped to study-lenses/ only; narrow by design — the pattern
	// already in use, not a speculative full dependency graph. The
	// zones see reaches between regions only: a reach down into a sibling's
	// shelf inside one region (languages/js/lenses/ into
	// languages/js/evaluators/lib/) is the shelf test's to catch
	// (eslint-rules/tests/study-lenses-shelves.test.ts), and the zone test
	// beside it lints fixtures against these zones. Tier 3: contracts/ imports
	// only contracts/ — one zone refusing it every other top-level directory —
	// and no framework, which the block after this one refuses by package name.
	// One more edge: a language under evaluators/ never imports a lens. The
	// notation edges: a notation imports no other notation but along a declared
	// edge, no language under evaluators/ but the ones it produces, and no lens;
	// a language under evaluators/ imports no notation, and nothing else under
	// embodiments/. What a language's folder under embodiments/ shares among its
	// modules is that language's: no other language's notation imports it, and
	// no language left under languages/. It imports no language but its own, no
	// notation and no shelf inside another region. Tier 1 holds between a
	// notation and its language as between any two
	// regions: the notation reaches the language's files and never a shelf
	// inside it.
	// The cross product also yields zones for a shelf a region
	// does not hold today (contracts/ has none): forward protection at no cost,
	// and a zone count is not a count of zones that can fire. No glob spans the
	// whole package, so evaluators-deprecated/, which is not a region, stays
	// outside every zone.
	// In a zone, target is the importing region and from the imported shelf —
	// the plugin's words; the shelf test's target is the imported path.
	{
		files: ['src/lib/study-lenses/**/*.ts', 'src/lib/study-lenses/**/*.tsx'],
		plugins: { import: eslintPluginImport },
		settings: {
			'import/resolver': {
				typescript: {
					alwaysTryTypes: true,
				},
			},
		},
		rules: {
			'import/no-restricted-paths': [
				'error',
				{
					basePath: STUDY_LENSES_BASE,
					zones: [
						...STUDY_LENSES_REGIONS.flatMap((target) =>
							STUDY_LENSES_REGIONS.filter(
								(from) =>
									from !== target &&
									!isStudyLensesLanguagePairRefused(from, target),
							).map((from) => {
								const exceptions = Object.entries(
									STUDY_LENSES_LIB_EXCEPTIONS[from] ?? {},
								)
									.filter(([, permitted]) => permitted.includes(target))
									.map(
										([leaf]) =>
											`${path.resolve(STUDY_LENSES_BASE, `src/lib/study-lenses/${from}/lib/${leaf}`)}/**`,
									);
								return {
									target: `./src/lib/study-lenses/${target}/**/*`,
									from: studyLensesShelfGlobs(from),
									...(exceptions.length > 0 ? { except: exceptions } : {}),
									message: `Import ${from}'s public surface (index.ts, types.ts or a file of its types/), not a lib/ or components/ shelf inside it, from ${target}/ (up-or-across).`,
								};
							}),
						),
						...STUDY_LENSES_COMPONENTS_REFUSED_TO.map((target) => ({
							target: `./src/lib/study-lenses/${target}/**/*`,
							from: './src/lib/study-lenses/components/**/*',
							message: `${target}/ never imports the package's components/ — contracts/ imports only contracts/, and a lib/ holds no React.`,
						})),
						{
							target: './src/lib/study-lenses/components/**/*',
							from: STUDY_LENSES_COMPONENTS_REFUSES.map(
								(region) => `./src/lib/study-lenses/${region}/**/*`,
							),
							message:
								"The package's components/ imports only lib/ and contracts/ — a component the orchestrator and the lenses share knows no language and no lens.",
						},
						...STUDY_LENSES_LANGUAGES.flatMap((target) =>
							STUDY_LENSES_LANGUAGES.filter((from) =>
								isStudyLensesLanguagePairRefused(from, target),
							).map((from) => ({
								target: `./src/lib/study-lenses/${target}/**/*`,
								from: `./src/lib/study-lenses/${from}/**/*`,
								message: `${target}/ never imports ${from}/ — a language left under languages/ is isolated from every other; what both need is generic (lib/) or a contract (contracts/).`,
							})),
						),
						{
							target: './src/lib/study-lenses/contracts/**/*',
							from: STUDY_LENSES_OUTSIDE_CONTRACTS.map(
								(directory) => `./src/lib/study-lenses/${directory}/**/*`,
							),
							message:
								'contracts/ imports only contracts/ — a contract knows no language, no lens and no library of the package.',
						},
						{
							target: './src/lib/study-lenses/evaluators/**/*',
							from: './src/lib/study-lenses/lenses/**/*',
							message:
								'A language never imports a lens — every lens lives at the package root and imports, of the two axes, only the embodiment modules it reads or translates into and the notional machines it draws, and no evaluator.',
						},
						{
							target: './src/lib/study-lenses/embodiments/**/*',
							from: './src/lib/study-lenses/lenses/**/*',
							message:
								'A notation never imports a lens — every lens lives at the package root and imports, of the two axes, only the embodiment modules it reads or translates into and the notional machines it draws, and no evaluator.',
						},
						{
							target: './src/lib/study-lenses/evaluators/**/*',
							from: './src/lib/study-lenses/embodiments/**/*',
							message:
								'A language never imports anything under embodiments/ — a notation imports the language it produces, never the other way round.',
						},
						...STUDY_LENSES_NOTATIONS.flatMap((notation) => [
							...STUDY_LENSES_NOTATIONS.filter(
								(other) =>
									other.id !== notation.id &&
									!notation.notations.includes(other.id),
							).map((other) => ({
								target: `./src/lib/study-lenses/embodiments/${notation.path}/**/*`,
								from: `./src/lib/study-lenses/embodiments/${other.path}/**/*`,
								message: `embodiments/${notation.path}/ never imports embodiments/${other.path}/ — a notation imports another only along an edge STUDY_LENSES_NOTATIONS declares.`,
							})),
							...STUDY_LENSES_PL_LANGUAGES.filter(
								(language) => !notation.languages.includes(language),
							).map((language) => ({
								target: `./src/lib/study-lenses/embodiments/${notation.path}/**/*`,
								from: `./src/lib/study-lenses/evaluators/${language}/**/*`,
								message: `embodiments/${notation.path}/ never imports evaluators/${language}/ — a notation imports only the languages STUDY_LENSES_NOTATIONS says it produces.`,
							})),
							...STUDY_LENSES_LANGUAGE_FOLDERS.filter(
								(folder) => folder !== notation.path.split('/')[0],
							).map((folder) => ({
								target: `./src/lib/study-lenses/embodiments/${notation.path}/**/*`,
								from: studyLensesSharedGlobs(folder),
								message: `embodiments/${notation.path}/ never imports what embodiments/${folder}/ shares among its own modules — a language's snippet type and shared catalogs are that language's.`,
							})),
						]),
						...STUDY_LENSES_LANGUAGES.filter((region) =>
							region.startsWith('languages/'),
						).map((region) => ({
							target: `./src/lib/study-lenses/${region}/**/*`,
							from: STUDY_LENSES_LANGUAGE_FOLDERS.flatMap(
								studyLensesSharedGlobs,
							),
							message: `${region}/ never imports what a language's folder under embodiments/ shares among its modules — a language left under languages/ is isolated from every other; what both need is generic (lib/) or a contract (contracts/).`,
						})),
						...STUDY_LENSES_LANGUAGE_FOLDERS.map((folder) => ({
							target: studyLensesSharedGlobs(folder),
							from: [
								...STUDY_LENSES_LANGUAGES.filter(
									(region) => region !== `evaluators/${folder}`,
								).map((region) => `./src/lib/study-lenses/${region}/**/*`),
								...STUDY_LENSES_NOTATIONS.map(
									(notation) =>
										`./src/lib/study-lenses/embodiments/${notation.path}/**/*`,
								),
								...STUDY_LENSES_REGIONS.filter(
									(region) => region !== `evaluators/${folder}`,
								).flatMap(studyLensesShelfGlobs),
							],
							message: `What embodiments/${folder}/ shares among its modules is that language's: it imports no language but its own, no notation and no shelf inside another region.`,
						})),
					],
				},
			],
		},
	},
	// Tier 3's other half: a contract imports no framework, so a lens and the
	// public door are DOM mount functions.
	{
		files: ['src/lib/study-lenses/contracts/**/*.{ts,tsx}'],
		rules: {
			'no-restricted-imports': [
				'error',
				{
					paths: [
						{
							name: 'react',
							message: 'contracts/ imports no framework.',
						},
						{
							name: 'react-dom',
							message: 'contracts/ imports no framework.',
						},
					],
					patterns: [
						{
							group: ['react/*', 'react-dom/*'],
							message: 'contracts/ imports no framework.',
						},
					],
				},
			],
		},
	},

	// =========================================================================
	// Zone 2d: study-lenses type-safety gate
	// =========================================================================
	// The type-safety rules are `warn` globally in Zone 2b so the trees outside
	// study-lenses/ stay visible without failing lint per violation — lint:js's
	// `--max-warnings` blocks only a warning count above its cap. The
	// study-lenses/ tree is held
	// to all of them, so `error` here makes them a blocking gate for it — the
	// same scoping principle as Zone 2c. A tree that moves into study-lenses/
	// inherits the gate.
	{
		files: ['src/lib/study-lenses/**/*.ts', 'src/lib/study-lenses/**/*.tsx'],
		plugins: {
			'@eslint-community/eslint-comments': eslintComments,
		},
		// Flag eslint-disable directives that outlived their violation, so stale
		// suppressions don't rot. Scoped to the study-lenses/ tree, a real gate;
		// other trees stay lenient, same principle as Zone 2b/2c.
		linterOptions: { reportUnusedDisableDirectives: 'error' },
		rules: {
			// Every eslint-disable must carry a `-- reason`. The tree already
			// follows this by convention; enforce it so it can't quietly lapse.
			'@eslint-community/eslint-comments/require-description': [
				'error',
				{ ignore: [] },
			],
			'@typescript-eslint/no-explicit-any': 'error',
			'@typescript-eslint/no-unsafe-assignment': 'error',
			'@typescript-eslint/no-unsafe-call': 'error',
			'@typescript-eslint/no-unsafe-member-access': 'error',
			'@typescript-eslint/no-unsafe-return': 'error',
			'@typescript-eslint/restrict-template-expressions': 'error',
			'@typescript-eslint/no-non-null-assertion': 'error',
		},
	},

	// =========================================================================
	// Overrides
	// =========================================================================

	// --- Plain JS files: disable type-checked rules ---
	{
		files: ['**/*.js', '**/*.mjs'],
		...tseslint.configs.disableTypeChecked,
	},

	// --- Public API files: named exports allowed ---
	{
		files: [
			// Entry points at any depth (barrel / public-API files).
			'src/lib/**/index.ts',
			'src/lib/**/index.tsx',
			'src/plugins/**/index.ts',
			'src/plugins/**/index.tsx',
			// Domain-partition data files (documenting/, completing/) where
			// each file exports one slice of a union. The collection's
			// canonical structure is "many named exports per category".
			'src/lib/study-lenses/lib/documenting/*.ts',
			'src/lib/study-lenses/lib/completing/*.ts',
		],
		rules: {
			'import/no-named-export': 'off',
		},
	},

	// --- Type definition files: named exports allowed ---
	{
		files: ['**/types.ts', '**/*.types.ts', '**/types/*.ts'],
		rules: {
			'import/no-named-export': 'off',
		},
	},

	// --- Test files ---
	{
		files: [
			'**/*.test.ts',
			'**/*.test.tsx',
			'**/*.test.js',
			'**/tests/**/*.ts',
			'**/tests/**/*.tsx',
		],
		languageOptions: {
			globals: {
				describe: 'readonly',
				it: 'readonly',
				test: 'readonly',
				expect: 'readonly',
				beforeEach: 'readonly',
				afterEach: 'readonly',
				beforeAll: 'readonly',
				afterAll: 'readonly',
				vi: 'readonly',
			},
		},
		plugins: { vitest },
		rules: {
			// testing.md § Minimal Logic in Tests, checked: an `if` directly in a
			// `test`/`it` body (not a ternary, a loop, a nested `if` or a helper).
			// Plain `assert(cond)` from vitest narrows a type without one.
			'vitest/no-conditional-in-test': 'error',
			'import/no-named-export': 'off',
			'functional/immutable-data': 'off',
			'arrow-body-style': 'off',
			'sonarjs/no-duplicate-string': 'off',
			// Tests use 'const v = list.find((v) => ...)' patterns where the
			// outer var and inner callback param share a name (throwaway
			// short locals). Production code keeps the rule on.
			'@typescript-eslint/no-shadow': 'off',
			'@typescript-eslint/no-unsafe-call': 'off',
			'@typescript-eslint/no-unsafe-member-access': 'off',
			'@typescript-eslint/no-unsafe-assignment': 'off',
			'@typescript-eslint/no-unsafe-return': 'off',
			'@typescript-eslint/no-explicit-any': 'off',
		},
	},
	{
		files: CONDITIONAL_IN_TEST_PREEXISTING,
		rules: { 'vitest/no-conditional-in-test': 'off' },
	},

	// --- Error types: class/this allowed per JS Error convention ---
	{
		files: ['src/**/errors/**/*.ts', 'src/**/create-enforcement-error.ts'],
		rules: {
			'functional/no-classes': 'off',
			'functional/no-this-expressions': 'off',
			'no-invalid-this': 'off',
		},
	},

	// =========================================================================
	// Prettier compat (must be last)
	// =========================================================================
	eslintConfigPrettier,
);
