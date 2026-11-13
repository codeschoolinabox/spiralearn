<!-- cspell:ignore redex -->

# scm/lib/substituting — architectural sketch

> Written at Phase 0, before implementation. Each function's implementation is
> held against this document — not what the code does, but what shape it takes.

## Execution phases

One machine step, from a state to a step outcome and the next state:

1. **Between forms** (sync, pure) — with no current expression, the next
   top-level datum is taken. Input: the state. Output: the program's end; or a
   form whose expression is now current; or, for a procedure definition, its
   binding at once; or a model break, for a second definition of a global name;
   or a failure, for a datum that is not an expression or a shape the machine
   has no rule for.
2. **Find the redex** (sync, pure) — the current expression is searched in
   applicative order for the next sub-term to rewrite. Input: the expression.
   Output: the redex's path, or none when the expression is a value.
3. **Rewrite the redex** (sync, may allocate) — the redex is rewritten by the
   rule its shape calls for. Input: the redex, the globals, the heap. Output:
   its replacement and the rule; or a model break; or a failure.
4. **Replace** (sync, pure) — the replacement is put where the redex was. Input:
   the expression, the path, the replacement. Output: the next expression, every
   term off the path shared with the last.
5. **Settle a form** (sync, pure) — an expression that is a value at its root
   ends its form: bound, for a `define`, or the form's value.

## Data flow

```mermaid
flowchart TD
  P["program datums"] -->|load| S["machine state"]
  S -->|take the next form · pure| E["current expression"]
  S -->|a procedure definition · bound at once| B["binding"]
  B --> S
  S -->|a datum that is not an expression, or a shape with no rule| F
  S -->|a second define of a global name| MB
  S -->|no form left| DONE["program done"]
  E -->|find the redex · applicative order| R{"redex found?"}
  R -->|no · the expression is a value| V["form's value, or a binding"]
  V --> S
  R -->|yes| X["redex + path"]
  X -->|rewrite by its rule · may allocate| O{"outcome"}
  O -->|replacement| N["next expression"]
  N --> E
  O -->|a form the model cannot describe| MB["model break"]
  O -->|learner's error| F["failure"]
```

## Structural constraints

- A step is pure but for the heap: it returns a new state and never changes the
  old one; the heap is shared between states and only appended to.
- A learner's error is a step outcome, never a throw; a throw from the machine
  is a defect of the machine.
- No walk recurses on the depth of an expression: finding, replacing,
  substituting, writing and converting a term each keep their own stack, so a
  recursion a thousand deep is stepped like one ten deep.
- Each step costs time in the size of the current expression: the machine keeps
  no index of redexes between steps.
- A model break is detected when its form is reached, not before: the steps up
  to it run.

## Out of scope

- Events, gating and bounds — the evaluator's.
- Normal order, which SICP's §1.1.5 also describes: this machine is applicative
  order only.
- State of any kind, and a body's own definitions: every form that needs them is
  a model break.
