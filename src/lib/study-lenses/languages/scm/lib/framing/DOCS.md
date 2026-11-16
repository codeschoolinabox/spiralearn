# scm/lib/framing — architectural sketch

> Written at Phase 0, before implementation. Each function's implementation is
> held against this document — not what the code does, but what shape it takes.

## Execution phases

0. **Load** (sync, pure) — a program becomes the machine's first state. Input:
   the program's datums. Output: a state before the first form, the global frame
   empty, nothing waiting.
1. **Take up** (sync, at a form's start) — the next top-level form is checked
   for its shape and becomes what is evaluated, in the global frame, with its
   form's work waiting. Input: a state between forms. Output: the state with
   that form under evaluation, or a `syntax` failure, or done.
2. **Evaluate** (sync, may allocate pairs, append a promise or append a frame) —
   one expression in one frame. A literal, a quotation, a name, a `lambda` or a
   `delay` (a new promise) gives its value, and a procedure `define` its
   closure, its `define` work pushed; `(cond)`, `(and)` and `(or)` their value;
   `apply` or `force` as an operator no frame binds, with no operand, an `arity`
   failure; a `let` with no bindings makes its frame and goes on with its body;
   any other form goes on with its first sub-expression, pushing the work
   waiting on it where any waits — none for a `begin`, `and` or `or` of one
   expression or a `cond` whose first clause is `else` with one expression.
   Input: an expression, its frame, the state. Output: one step's outcome.
3. **Continue** (sync, may write the stores) — a value meets the work on top of
   the stack: the work goes on with its next sub-expression, binds, assigns,
   remembers, makes a `let`'s frame once its values are all in, builds a
   `cons-stream`'s pair with its cdr a new promise, returns to a caller, ends
   the form, or — a combination's values all in — applies. Input: a value, the
   state. Output: one step's outcome.
4. **Apply** (sync, may append a frame or write the heap) — a procedure and its
   arguments: a primitive gives its value or a failure; a closure's call makes a
   frame extending the closure's and goes on with its body there; `apply`
   spreads a list; `force` gives a remembered value or goes on with the
   promise's expression in its frame. Input: the values, the state. Output: one
   step's outcome.

## Data flow

```mermaid
flowchart TD
  P["program datums"] -->|load| S0["first state"]
  S0 -->|take up · shape checked| Q{"form well shaped?"}
  Q -->|no| F["failure"]
  Q -->|yes| EV["expression in a frame"]
  EV -->|"evaluate · literal, quotation, name, lambda, delay, (cond), (and), (or)"| V["value"]
  EV -->|evaluate · a name with no binding| F
  EV -->|evaluate · apply or force with no operand: arity| F
  EV -->|evaluate · a form waits| W["work pushed"]
  W --> EV
  V -->|continue · next sub-expression| EV
  V -->|continue · binding made or changed, promise remembered, stream pair built| V
  V -->|continue · a let's values all in: its new frame| EV
  V -->|continue · set! of a name no frame binds| F
  V -->|continue · all values in| A["procedure and arguments"]
  A -->|apply · primitive| V
  A -->|apply · force a remembered promise| V
  A -->|apply · closure: new frame| EV
  A -->|apply · force an unforced promise| EV
  A -->|wrong arity, wrong type, not a procedure, not a promise| F
  V -->|continue · form's work ends| S1["state between forms"]
  S1 --> Q
  S1 -->|no form left| D["done"]
```

## Structural constraints

- Each step is one move: it either evaluates one expression or hands one value
  on, and names at most one moment. No step evaluates an expression and applies
  its value.
- No walk recurses on the depth of a program or a value: the waiting work is a
  stack the machine keeps, so a recursion ten thousand calls deep grows the
  stack, never the JavaScript stack.
- A call in tail position pushes no return: the work waiting for it is the
  caller's own.
- Evaluating, continuing and applying each return the next step, never call one
  another, except that continuing applies when a combination's last value is in.
- A learner's error — a name with no binding, a value applied that is not a
  procedure, the wrong number of arguments, a primitive given the wrong type, a
  `force` of a value that is not a promise — ends the run as a failure returned
  as data. A throw from this machine is a defect of the machine.
- The frame store, the promise store and the heap are the only things written,
  and only by appending a frozen cell or putting a new frozen cell at an id; a
  value, a frame, a closure, a continuation and a state's own fields never
  change; a state's three stores are shared by every state of the run.
- Writing a value never recurses on its depth nor on a chain of forced promises,
  and always ends, a value that reaches itself included.
- A frame's parent is the closure's frame for a call and the current frame for a
  `let`, never the caller's frame for a call.

## Out of scope

- Turning steps into events, gating them, and the run's budget and cap: the
  evaluator's.
- Normal order, `amb`, explicit-control evaluation (§5.4), `eval` with an
  environment argument, and frame reclamation.
- The forms with no rule here, which the substitution machine names.
