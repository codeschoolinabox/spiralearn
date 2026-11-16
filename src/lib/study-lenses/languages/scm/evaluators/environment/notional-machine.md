<!-- cspell:ignore datums -->

# The environment machine

The notional machine of the environment evaluator: SICP's environment model
(§3.2), as the evaluator runs it. It is defined by its events — the moments this
machine has — and every lens that shows this evaluator draws from these events
and no others: a lens may show fewer, never others. [README.md](./README.md)
says what the evaluator is and states its contract; [DOCS.md](./DOCS.md)
constrains its structure; the machine it steps is
[`../../lib/framing/`](../../lib/framing/README.md).

This document is the evaluator's own, and the only account of this machine.
Scheme has no one machine its evaluators project: each semantic model is a
machine of its own, and the substitution model's is
[another document](../substitution/notional-machine.md) with other moments.
**Pedagogy is not decided here.** This document says what the machine does;
lenses choose what to show.

## The machine at a glance

The machine holds what §3.2's diagrams draw: **frames** — boxes of bindings,
each with an arrow to the frame it extends — and **procedures** — a pair of
circles, one pointing at the code, one at the frame it was made in. An
expression is always evaluated _in a frame_; a name means its first binding up
the chain of arrows. Calling a procedure draws a new frame, binding its
parameters, with its arrow to the procedure's frame — not the caller's — and
evaluates the body there.

```text
(define (make-counter)          procedure  procedure A, made in frame 0
  (let ((count 0))              define     make-counter = A, in frame 0
    (lambda ()
      (set! count (+ count 1))
      count)))
(define c1 (make-counter))      form       (make-counter)
                                call       A: frame 1, extending frame 0, no bindings
                                let        frame 2, extending frame 1: count = 0
                                procedure  procedure B, made in frame 2
                                return     from A's call to frame 0: B
                                define     c1 = B, in frame 0
(c1)                            form       (c1)
                                call       B: frame 3, extending frame 2
                                lookup     count, in frame 3, found in frame 2, 1 hop: 0
                                assign     count in frame 2: 1
                                lookup     count, in frame 3, found in frame 2, 1 hop: 1
                                return     from B's call to frame 0: 1
                                value      1
```

(The letters stand for the ids a run mints. The lookups of `make-counter`, `c1`
and `+`, and the `primitive` moment for `+`, are left out of the sketch; a run
emits them.)

## State

- **The frames** — every frame made, by id: the global frame, 0, and one more
  for each call and each `let`. Each holds its bindings and its parent. A frame
  is never removed.
- **The procedures** — closures, each naming the frame it was made in.
- **The promises** — each a delayed expression and its frame, or the value it
  gave, remembered.
- **The heap** — the pairs the program built, which `set-car!` and `set-cdr!`
  write.
- **The current frame and the waiting work** — what is being evaluated, in which
  frame, and what is waiting for its value. Calls a return is waiting for are
  the deferred operations of §1.2.1; a call in tail position adds none.

**Names.** A name in the program means its binding in the first frame, up the
chain from the current frame, that has one; a name no frame binds is a primitive
the language supplies, or else unbound. The special-form keywords — `define`,
`lambda`, `if`, `cond`, `else`, `and`, `or`, `let`, `begin`, `quote`, `set!`,
`delay`, `cons-stream` — are reserved. `apply` and `force` are rules of
application, as the substitution machine has them: as an operator, unless the
program binds the name, each is that rule.

What the state does not hold is as much a part of the model: no snapshot of the
frames is ever an event. The picture at any moment is the frames' history —
every `call`, `let`, `define` and `assign` before it.

## The moments

Each `###` moment below is one event kind, named as its heading is, and has one
gate in the evaluator's options of the same name. The option tree is this
section's table of contents, as data: a suite checks that the resolved options'
gates and these headings are the same set.

### `form`

A top-level form is taken up: it is evaluated next, in the global frame. Carries
the form's index in the program and its expression. For `(define x e)` the
expression is `e`. A procedure definition, `(define (f x) …)`, binds at once and
has no `form` moment — only its `procedure` and `define`.

### `lookup`

A name is evaluated: its value is found. Carries the name, the frame it was
evaluated in, the frame that binds it — `null` for a primitive — how many frames
up the chain that is, and the value and its text. An operator's name is looked
up like any other.

### `procedure`

A `lambda` is evaluated, or a procedure is defined: a closure is made. Carries
its id, the name it was defined under or `null`, its parameters, the frame it
was made in, and its text.

### `call`

A closure is applied to its arguments: a new frame is made, binding each
parameter to its argument, extending the closure's frame, and its body is
evaluated there. Carries the closure's id, the new frame, its parent, the frame
the call was made in, the bindings, and whether the call is in tail position —
when it is, no return waits for it: the value goes straight to whatever waited
for the call that made it.

### `primitive`

A primitive is applied to its arguments and gives its value: `(+ 2 3)` → `5`.
Carries the primitive's name, the arguments and their texts, and the value and
its text. `set-car!` and `set-cdr!` are `mutate` moments instead.

### `mutate`

`set-car!` or `set-cdr!` writes a pair, however its operator was spelled.
Carries the pair's id, which slot, and the new value and its text. Every
reference to the pair sees the write (§3.3.1).

### `let`

A `let` whose initial values are all in makes a frame binding each name,
extending the frame the `let` was evaluated in, and evaluates its body there.
Carries the new frame, its parent and the bindings.

### `define`

A binding is made in the frame a `define` is evaluated in — the global frame at
top level, a call's frame in a body — or the value it holds there is replaced.
Carries the frame, the name, and the value and its text.

### `assign`

`set!` changes the binding of a name in the first frame up the chain that has
one. Carries that frame, the name, and the new value and its text.

### `return`

A call's body has given its value, and it goes back to the frame the call was
made in. Carries the closure's id, the frame the call ran in, the frame it goes
back to, and the value and its text. A call in tail position has no `return` of
its own: the value passes through to the `return` its caller is waiting for.

### `delay`

A promise is made: `delay`'s expression, or `cons-stream`'s second operand, held
unevaluated with the current frame. Carries its id, the frame, and for a
`cons-stream` the pair whose cdr the promise is.

### `force`

A promise is forced. Carries its id and whether it was forced before: if so, its
remembered value and text, and nothing more is evaluated; if not, `null` both,
and its expression is evaluated now in its frame.

### `remember`

A force that found its promise unforced has its value: the first such value is
remembered, so every later force gives it at once (§3.5.1's memoized promise). A
promise forced again inside its own first force gives one more `remember` for
each such force, each after the first carrying the value the first one stored.
Carries its id, and the value and its text.

### `value`

A top-level form that is not a definition has its value. Carries the form's
index, the value and its text. The program's value is the last form's, when the
last form is not a definition; a program whose last form is a definition, or
that has no forms, has none.

### `error`

The program cannot go on: a name with no binding, a `set!` of a name no frame
binds, a value applied that is not a procedure, the wrong number of arguments, a
primitive given the wrong type, a `force` of a value that is not a promise, a
division by zero, an exact division that does not come out even, or a top-level
form whose shape the machine refuses when it is taken up. Carries the failure
and where it happened.

## What the machine never does

- **It never substitutes.** A parameter is a binding in a frame, looked up when
  it is reached; the body's text is never rewritten.
- **It never extends the caller's frame on a call.** A call's frame extends the
  frame its closure was made in: that is what makes a procedure remember.
- **It never forgets a frame.** Every frame stays, so any event's frame can be
  drawn at any later moment.
- **It never evaluates a forced promise again.** A forced promise gives its
  remembered value.
- **It never reorders.** Operands are evaluated left to right; two runs of one
  program take the same steps.

## Predictions worth making

- `make-counter.scm`: each `(c1)` is a `call` whose new frame extends the frame
  `make-counter`'s `let` made for `c1` — and the `assign` to `count` lands
  there, not in the call's own frame; `c2` was made under a `let` frame of its
  own, so its count is apart, and the program's value is `3`.
- The recursive factorial of §1.2.1 on `n`: `n` `call`s, each waiting for a
  `return`; the iterative one (`factorial.scm`'s `factorial-iter`): one `call`
  not in tail position, then `n + 1` `call`s of `fact-iter` in tail position,
  and one `return`.
- `delay-force.scm`: one `delay`, then a `force` with `memoized: false`, the
  `primitive` for `*`, and a `remember` of `42`. Forcing the promise again would
  give a `force` with `memoized: true` and no `primitive`.
- A program substitution breaks on runs here through the break: the forms before
  it give the same values under both models.

## Navigation

- The evaluator: [README.md](./README.md).
- The sketch: [DOCS.md](./DOCS.md).
- The machine's code: [`../../lib/framing/`](../../lib/framing/README.md).
- The kind: [`../README.md`](../README.md).
