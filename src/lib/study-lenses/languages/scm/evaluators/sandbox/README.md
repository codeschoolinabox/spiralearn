<!-- cspell:ignore scheming servedir -->

# sandbox

**A live bench for the Scheme evaluators.** Type a program or pick one from the
corpus, set the substitution evaluator's gates and bounds, Run it, and watch its
events printed as they stream, then its result.

**Written for:** the developer at this machine. No learner sees it. Nothing here
is published or registered anywhere; only its own tests run in CI, with the unit
project.

```bash
node src/lib/study-lenses/languages/scm/evaluators/sandbox/dev-server.mjs
```

It prints a URL: `http://127.0.0.1:5183/`, this machine only. Port 5183 is this
bench's; the sibling Scheme benches take 5179, 5181 and 5182. Nothing is written
to disk: the bundle is built in memory and served from there. Save any file the
bundle imports, or edit, add or move a corpus program, and the page reloads once
the bundle changes. An edit to `dev-server.mjs` itself takes a restart.

## What it is, and what it is not

**It runs the real modules.** The page mounts
[`mount-sandbox.ts`](./mount-sandbox.ts), which reads the program with the
reader, [`../../lib/reading/`](../../lib/reading/README.md), and runs it with
the substitution evaluator, [`../substitution/`](../substitution/README.md),
through its `index.ts`. What it prints is what the evaluator emits:
[`format-event.ts`](./format-event.ts) writes each event as one line,
[`format-result.ts`](./format-result.ts) the result as its lines. Each file's
JSDoc states its exact rules; this README does not restate them.

**It is not a test.** The page gates nothing. The evaluator's own suites say
whether it is correct; the bench is for looking. Its own functions are tested
with examples, like any others.

## What the page shows

- **Program** — the corpus picker, listing every program under
  [`spiralearn/scheming/`](../../../../../../../spiralearn/scheming/README.md)
  as `level/file`, and the text box. Picking fills the text box; typing drops
  the pick.
- **Options** — the evaluator (substitution, the one there is), a checkbox per
  gate (`form`, `define`, `value`, `modelBreak`, `error`) and per rewrite rule,
  and the bounds: `seconds`, empty for the 5-second default, and `steps`,
  starting at 100,000. An emptied field takes the evaluator's default; a value
  it refuses is shown as its refusal, word for word.
- **Run and Stop.** Stop cancels the live run.
- **What a run prints** — its status, whether the program is applicable (it runs
  either way), one line per event, then the result: outcome, `ok`, steps taken,
  events, value, and the error or the model break where there is one. A program
  that does not read shows the reader's failures and runs nothing.

The program and its pick are kept in session storage under
`scm-evaluators-sandbox`, so the reload after a save shows the same program.

## The checkpoint it is built for

| do                                                    | expect                                                                                         |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| pick `l1-procedures/fib.scm`, Run                     | `form`, `rewrite` and `value` lines, rewrite lines indented by depth; the result's `value: 55` |
| pick `l3-state/make-counter.scm`, Run                 | a `modelBreak` line naming `set!`; `outcome: model-break`                                      |
| untick `rewrite.primitive`, pick `fib.scm` again, Run | no `rewrite primitive` line; the lines numbered from `#1` with no gap; `value: 55`             |

## Stated limits

- **Two strings no check sees.** The dev server's bundle entry is a string
  resolved against this directory, and the corpus path is built by climbing to
  the repository's root; neither `tsc`, eslint nor a test reads them. After a
  move, run the server and watch for an esbuild resolve error or an `ENOENT`.
- **The corpus reading is written three times** — here, in the levels bench and
  in the lenses bench, each as `{ level, file, source }`; and
  `types/corpus-program.ts` is a copy of the lenses bench's. A change to the
  corpus's layout is made in all three.
- **A kept pick shows the text kept, not the file's current text.** After
  editing a corpus program on disk, the reload shows its old text under its
  pick: pick `— type a program —`, then the program again, to load the new one.
- **Printed lines are capped at 10,000.** The run goes on past the cap, and a
  last line counts the events not printed; the result's `events` count is the
  whole run.
- **`steps` starts at 100,000, not the evaluator's 1,000,000.** A run to the
  default cap holds about a million events in memory — measured near 1.3 GB in
  jsdom.
- **The budget is the run's own time**, as the evaluator states
  ([`../substitution/README.md` § Stated limits](../substitution/README.md#stated-limits)):
  the time the bench spends printing an event is not counted, but stepping is
  wall-clock, so on a loaded machine a long corpus program such as
  `count-change.scm` (about 3 s of stepping, measured in Node) can end as
  `timeout` at the 5-second default — raise `seconds` to see it finish.
- **One evaluator.** The environment model's evaluator, when it lands, adds a
  picker.
- **Named `mount-sandbox`, not `mount-bench`:** vitest's default coverage
  exclude drops any `*-bench.ts` file.
- **The checkpoint was observed in the built-in browser by page events**, not by
  eye: its layout has not been judged.

No `ux/` twin: the bench has no learner, and its page is described above.

## Navigation

- Parent: [`../README.md`](../README.md) — the Scheme evaluators.
- What it runs: [`../substitution/`](../substitution/README.md).
- Sibling benches: [`../../sandbox/`](../../sandbox/README.md) (the reader),
  [`../../levels/sandbox/`](../../levels/sandbox/README.md),
  [`../../lenses/sandbox/`](../../lenses/sandbox/README.md).
