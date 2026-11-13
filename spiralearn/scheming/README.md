# scheming

A corpus of small Scheme programs, one `.scm` file each, for testing the `scm`
language's members: its levels check that each program is admitted at its own
level and refused at the one below; its evaluators run the programs their
semantic model applies to, and where two evaluators both run a program their
final values agree; its lenses are tried on programs a learner would really
write. It holds Scheme programs only — no code the site runs — and is not
published on the site.

The programs follow _Structure and Interpretation of Computer Programs_ (SICP),
stage by stage, and each one names the section it follows.

## What lives here

```text
scheming/
  README.md           this file
  l0-arithmetic/      numbers, + - * /, comparison, nested combinations (SICP §1.1.1–1.1.3)
  l1-procedures/      define, lambda, if, cond, and/or, let, recursion, internal define (§1.1.4–1.3)
  l2-data/            cons/car/cdr, quote, symbols, null?/pair?/eq?, list operations (ch. 2)
  l3-state/           set!, set-car!/set-cdr!, begin, a body of several expressions (§3.1–3.3)
  l4-streams/         delay/force, cons-stream, stream operations (§3.5)
  l5-metacircular/    eval and apply as procedures, programs as data (§4.1)
```

**A program's directory is its level**: the lowest level whose forms the program
needs, the levels being cumulative. The directory is the only tag — no header
repeats it — so a program that moves level is moved, not edited. The six levels
and their forms above follow the settled ladder.

## The rules every program keeps

- **Only forms its level admits**, its own and every level's below it. The rows
  above name forms, not every primitive procedure; the ladder places `not`, `>=`
  and `remainder` at L1, and the `cadr` family and `list` at L2. `abs` is not a
  primitive: a program that uses it defines it. A body of several expressions is
  an L3 form, like `begin`; internal defines followed by one expression are not.
- **What lifts a program to L4 or L5.** An L4 program uses `delay` and `force`,
  or `cons-stream`. An L5 program calls `apply` (or `eval`) — a call a level can
  see in the source; the forms of a small metacircular evaluator are otherwise
  all L3's or lower, so that call is what makes it L5. No program calls the
  host's own `eval` with an environment argument, whose spelling differs between
  implementations.
- **Every procedure beyond the level's primitives is defined in the program.**
  The streams programs define `stream-car`, `stream-cdr`, `stream-ref`,
  `the-empty-stream` and `stream-null?` themselves; `cons-stream` is the form
  they rely on.
- **Only syntax the reader reads.** No character literals (`#\a`), rationals
  (`1/2`), vectors, or radix and exactness prefixes — the reader refuses them, a
  vector in part (its `#`)
  ([`scm/lib/lib/lexing/` § Scope of the syntax](../../src/lib/study-lenses/languages/scm/lib/lib/lexing/README.md#scope-of-the-syntax)).
- **No output, and no operand with a side effect.** No `display` or `newline`: a
  program's result is its last value. And no combination whose operands change
  state, because implementations evaluate operands in different orders — MIT
  Scheme right to left — and two evaluators that both run a program must agree
  on it.

## A file's header and its value line

Each file opens with comment lines naming what the program shows and the SICP
section it follows, then a line that says how it relates to SICP's text, in one
of three words: **verbatim**, naming anything brought in from another section;
**after** the section, naming what changed; or **own**, a program of its own on
the section's idea.

Where the last top-level form's value is one an evaluator can compare exactly —
an exact integer smaller than 2^53 in magnitude, `#t` or `#f`, a symbol, a
string, or a proper list of these — the file ends with a value line, written as
R7RS `write` prints it:

```scheme
(fib 10)
;; value: 55
```

A program whose value is a decimal, a procedure, a stream or unspecified carries
no value line.

Each value line is checked against MIT Scheme, the implementation SICP's own
course used, by evaluating the file's forms in order in a fresh child of the
global environment — so a program's own `map` or `last-pair` cannot replace the
host's — and writing the last value; the command exits 0 only on success:

```bash
mit-scheme --quiet --eval "(let ((p (open-input-file \"spiralearn/scheming/l1-procedures/fib.scm\")) (env (extend-top-level-environment system-global-environment))) (let loop ((v #f)) (let ((x (read p))) (if (eof-object? x) (begin (write v) (newline) (%exit 0)) (loop (eval x env))))))" < /dev/null
```

## Credit and licence

The programs follow _Structure and Interpretation of Computer Programs_, second
edition, by Harold Abelson and Gerald Jay Sussman with Julie Sussman, © 1996 by
The Massachusetts Institute of Technology, licensed under the
[Creative Commons Attribution-ShareAlike 4.0 International License](https://creativecommons.org/licenses/by-sa/4.0/)
(CC BY-SA 4.0), based on a work at
[mitpress.mit.edu](https://mitpress.mit.edu/). Most programs here carry SICP's
text, whole or in part — a header saying **after** can still mean a few renames
— so this directory as a whole is under CC BY-SA 4.0, ShareAlike included, not
under the repository's MIT licence.

## Navigation

- The language:
  [`src/lib/study-lenses/languages/scm/`](../../src/lib/study-lenses/languages/scm/README.md).
- The reader every program is read by:
  [`scm/lib/reading/`](../../src/lib/study-lenses/languages/scm/lib/reading/README.md).
