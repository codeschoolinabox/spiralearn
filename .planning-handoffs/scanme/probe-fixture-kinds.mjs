/**
 * Which acorn token each `scanme` fate-table fixture actually produces.
 *
 * WHY THIS EXISTS. `tests/core.test.ts`'s ten-row `it.skip.each` — the fate
 * table — pins one source string per `InputElementKind`. Four of those rows
 * (`DivPunctuator`, `RightBracePunctuator`, `TemplateSubstitutionTail`,
 * `RegularExpressionLiteral`) were added late in Phase 0 and each fixture was
 * checked against acorn before it shipped. This is that check, kept so the
 * next session can re-run it instead of trusting a row.
 *
 * ⚠ WHAT IT DOES NOT DO, and mistaking this costs an hour. It prints **acorn's
 * own token labels** (`name`, `privateId`, `regexp`, `num`, …), NOT
 * `lib/scanning`'s `InputElementKind` values. The mapping between them lives in
 * `src/lib/study-lenses/lib/scanning/derive-input-elements.ts`; read it there
 * rather than inferring it from this output. It also shows no trivia at all —
 * acorn's tokenizer emits no whitespace or line-terminator tokens, and the
 * `WhiteSpace` / `LineTerminator` elements are the scanning leaf's own
 * construction over the gaps between tokens.
 *
 * RUN IT from the repository root, so `require('acorn')` resolves against the
 * repo's own `node_modules`:
 *
 *     node .planning-handoffs/scanme/probe-fixture-kinds.mjs
 *
 * The options mirror `embody/derive-tokens.ts` — `ecmaVersion: 2024`,
 * `onComment`, `ranges: true`. Do NOT "fix" them toward `lib/classifying`'s
 * helper, which runs at 2022 and refuses every program that lexes but does not
 * parse — the case this lens exists to serve.
 *
 * Promoted 2026-09-16 from the untracked repo-root file `scanme-frames.tmp.cjs`,
 * and renamed from `.cjs` to `.mjs` so the repository's own `lint:js` and
 * `format:check` globs reach it, which `.cjs` escapes. `.mjs` is also what every
 * other probe under `.planning-handoffs/` uses. The import is ESM for the same
 * reason: at `.js` with no `type` field in `package.json`, node reads CommonJS
 * while eslint reads ESM, and `require` fails `no-undef`,
 * that Phase 0 left behind. One change from that original: a `const isLT`
 * line-terminator predicate was defined and never called, and it is dropped.
 */

import * as acorn from 'acorn';

function kinds(src) {
	const tokens = [];
	const comments = [];
	try {
		const r = acorn.tokenizer(src, {
			sourceType: 'module',
			ecmaVersion: 2024,
			onComment: comments,
			ranges: true,
		});
		for (
			let t = r.getToken();
			t.type !== acorn.tokTypes.eof;
			t = r.getToken()
		) {
			tokens.push({ label: t.type.label, text: src.slice(t.start, t.end) });
		}
	} catch (e) {
		return 'THREW: ' + e.message;
	}
	return tokens.map((t) => t.label + '=' + JSON.stringify(t.text)).join(' ');
}

for (const src of [
	'a / b',
	'x = { }',
	'`a${b}c`',
	'a = /ab+c/gi',
	'class A { #a }',
	"'a'",
	'`a`',
	'1',
]) {
	console.log(JSON.stringify(src).padEnd(18), kinds(src));
}
