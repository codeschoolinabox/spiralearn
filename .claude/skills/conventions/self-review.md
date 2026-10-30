# Self-review

Run both at step 12 of every change outside Phase 0 (and at any self-review
point). A function with a Phase 0 suite has no step 12: its self-review is the
worker's own run of checklist 4 at step 9 of
[the `one-shot` skill's cluster](../one-shot/SKILL.md#the-cluster). Where such a
function grows into a folder of its own, a helper beside its entry may have a
single call site — growth is the one exception to the 2+-call-sites rule for a
new file ([§ Growth](../one-shot/SKILL.md#growth)).

**LLM anti-patterns** — resist these tendencies:

| Anti-Pattern                | Rule                                                         | Example fix                                                    |
| --------------------------- | ------------------------------------------------------------ | -------------------------------------------------------------- |
| **Over-engineering**        | Cross-file helper with one call site? Keep it in-file        | New `utils/get-x.ts` used once → within-file helper            |
| **Trivial indirection**     | Wrapper that names nothing? Inline it                        | `const x = getX(o)` → `const x = o.x`                          |
| **Class addiction**         | Linter blocks, but check first                               | `class X` → `function createX()`                               |
| **Future-proofing**         | User didn't ask? Don't add it                                | `options = {}` with unused fields → direct impl                |
| **Defensive coding**        | Validate at boundaries only                                  | Remove internal re-validation                                  |
| **Verbose docs**            | Name + types explain? Skip JSDoc                             | Only document WHY or non-obvious contracts                     |
| **Fake It without Make It** | Hardcoded values expire at the second test                   | Write the test that makes hardcoding impossible                |
| **Status hedging in docs**  | Status / phase / hedging belongs in plan, handoff, or commit | `## Status — pre-impl...` → plan file or `.planning-handoffs/` |
| **Confident repetition**    | A repo-state claim with no command behind it                 | "lint is clean" → `[measured: npx eslint <file>]`              |

**Pre-proposal checklist** — before proposing code, YES to all:

- [ ] **Simplest solution?** Not most "elegant" or "extensible"
- [ ] **Only what was requested?** No future-proofing, no nice-to-haves
- [ ] **Helpers placed by the extraction rule?** In-file freely for readability;
      new file only at 2+ call sites
- [ ] **Validate at boundaries only?** No re-validating internal calls
- [ ] **Junior-maintainable?** Understandable without explanation
- [ ] **Structural quality?** Implementation reflects the DOCS.md sketch (or,
      where none is owed, the stub's signature and JSDoc) — named phases,
      separated concerns, no surviving Fake It values
