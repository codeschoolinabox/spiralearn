<!-- cspell:ignore embodiments -->

# languages/js/embodiments

The JavaScript language's embodiment modules — the passive objects that turn a
snippet into the frozen embodiment every consumer reads. The directory is plural
by the human's ruling of 2026-09-21: "it should be
languages/[lang]/embodiments/, because there may be more than one. possibly for
different levels or with scm where there are different interpreters in SICP (a
simpler one without macros, one with, etc.). if more than one embodiment accept
the given code, the orchestrator can give a drop-down offering all that apply".
Each module directory is named by its module id, and a language's default module
carries the language id — today one member:

- [`js/`](./js/README.md) — the default JavaScript module (id `js`): given a
  snippet and a lens roster, it derives the program's facts (source, tokens,
  syntax tree, the entwined source⇄tree binding, static scope structure, snippet
  type), works out which lifecycle phases those facts leave reachable, attaches
  the lenses that fit — an assembly the courier model gives the orchestrator,
  which the package glossary's **study** entry names as this module's older
  placement — and freezes the result. Its `notional-machine.md` is the reader's
  model — a lens on the language's canon, not the canon (the axis's README
  states the rule).

A second module for the same language would sit beside it under its own id, and
when more than one opts in on a snippet the orchestrator offers the choice — a
fence's, else the learner's session choice, else the first in roster order
(human ruling 2026-09-17). The contract every module here satisfies is
[`../../../contracts/embodiments/`](../../../contracts/embodiments/README.md),
and its join contract says what a second language is held to.

## Navigation

- Parent: [`../README.md`](../README.md) — the JavaScript language directory.
- Contract:
  [`../../../contracts/embodiments/README.md`](../../../contracts/embodiments/README.md).
- Siblings: [`../lenses/`](../lenses/README.md),
  [`../evaluators/`](../evaluators/README.md),
  [`../levels/`](../levels/README.md),
  [`../translations/`](../translations/README.md),
  [`../lib/`](../lib/README.md).
- The axis: [`../../README.md`](../../README.md) — the rules every language
  directory obeys.
