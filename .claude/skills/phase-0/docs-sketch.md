# The DOCS.md architectural sketch

The format of the architectural sketch for `DOCS.md`, written prospectively in
Phase 0 where
[the skill's § 0.3](./SKILL.md#03-the-types-the-docsmd-sketch-and-the-tests)
owes one — where the module's data crosses its files.

## Architectural sketch format

The sketch describes _structure_, not _implementation_. It constrains the space
of acceptable implementations without fixing one.

Format constraints:

- Named execution phases with input/output state described in **domain terms**
- A **`## Data flow`** section with a Mermaid flowchart diagram at the
  directory's abstraction level (see [§ Data flow diagram](#data-flow-diagram)
  below)
- Structural constraints (what must fail loudly vs. degrade gracefully)
- Out-of-scope concerns (explicit boundary)
- **No function names, no variable names, no pseudocode** — if it looks like
  code, it has crossed the line into implementation. Rewrite in prose.

## Data flow diagram

In every `DOCS.md`, a `## Data flow` section contains a Mermaid flowchart
depicting the **data's journey** through the module:

- **Nodes are data states**, not files or types. Each node names a shape the
  data takes at some phase of processing — `raw source string`, `validated AST`,
  `frozen run result`, `event stream`, `formatted source`. Domain vocabulary
  from the ubiquitous language in step 0.1; never code identifiers, symbol
  names, or filenames.
- **Edges are transformations** that produce the next state. The label names the
  operation and its structural constraint — `parse, throws on SyntaxError`,
  `validate, pure`, `execute in Worker, async`, `inject loop guards, pure`.
- **Files / directories that don't transform data are invisible.** A re-export,
  a wrapper, a delegating shim — none are nodes. If multiple files cooperate on
  a single transformation, one edge labels it; the files are inside the
  implementation, not on the diagram. Domain-agnostic utilities (freeze, merge,
  clone) are also invisible.
- **Branching / joining**: when the data takes a different shape based on
  validation or config (e.g. parse-success vs. parse-error), use Mermaid's
  branch syntax (`{decision} -->|yes| ...`). When two pipelines merge into the
  same downstream state, draw both edges to the same node.
- **Abstraction level**: the depth of detail matches the directory's place in
  the tree. Top-level `DOCS.md` shows the user-source → final-result arc with
  maybe 4–6 nodes. A leaf module's `DOCS.md` zooms in on the intermediate shapes
  that module produces and consumes.
- The diagram answers "what shape is the data in at each phase, and what changes
  between phases" — not "what imports what." If you can answer the diagram by
  reading the import statements, you've drawn the wrong thing.
- **Exception — presentation-component module DOCS.** A module whose job is to
  _render_ — a React component that receives props and routes intent back up,
  owning no derivation of its own (e.g. `orchestrate/phases-panel/`,
  `orchestrate/dock/`) — MAY instead draw its `## Data flow` as a
  **component/prop-flow** diagram. In this mode the rules above are **suspended
  for this diagram**: the "nodes are data states / never filenames or
  identifiers / wrappers invisible" rules AND the architectural-sketch ban on
  function and variable names do not apply here. Nodes are the **owning
  orchestrator**, **this component**, its **rendered sub-regions**, and any
  **external surface it routes intent toward** (an engine, a library) drawn as a
  boundary node via a dotted edge; edges are props-down and callbacks-up, and
  their labels MAY name the actual props and callbacks — for a wiring diagram
  those names are the content. (The relaxation covers only this diagram's nodes
  and edge labels; prose phases and every other diagram keep the rules above.) A
  data-state diagram for a pure render component would be near-contentless,
  which is why this mode exists.
- **The qualifying test is ownership of derivation, not absence of reshaping.**
  A module qualifies for the exception only if every non-trivial shape it
  renders was derived by an upstream owner and handed in as a prop, and the
  module itself does only **render-local formatting** (mapping a roster to
  columns, formatting a label, assembling an options bag it hands straight
  onward). If it _computes_ a shape that **downstream consumers depend on** — a
  derivation, a parse, an accumulation that outlives the render — it is
  **data-transforming** and the data-state rules apply, wherever it sits in the
  tree. (The `derive-*.ts` siblings of these components are the contrast class:
  they own derivation, so they get data-state diagrams.) When in doubt: "does
  this module own a shape something downstream reads?" — if yes, data-state.

The same Mermaid syntax handles linear, branching, and joining flows. Use
whatever topology the actual data flow requires; there is no separate choice of
format.

## Template

````markdown
## Architectural Sketch

> Written Phase 0, before implementation. Each function's implementation is held
> against this document — not what the code does, but what shape it takes.

## Execution phases

1. **Validate** (sync, throws) — reject malformed input at the boundary; loud
   failure, no silent fallbacks. Input: raw user-provided options (may be
   partial or malformed). Output: validated options — structurally sound,
   confirmed at the boundary.

2. **Prepare** (sync, pure) — resolve defaults, expand shorthands, apply
   presets; no I/O or side effects. Input: validated options. Output: fully
   resolved config, no optional fields remaining.

3. **Execute** (async, delegates) — hand off to the registered tracer strategy;
   this is the only async phase. Input: resolved config + code string. Output:
   trace result.

## Data flow

```mermaid
flowchart TD
    A[raw options<br/>partial, unvalidated] -->|validate<br/>throws on malformed| B[validated options]
    B -->|prepare<br/>pure, resolves defaults| C[resolved config]
    C -->|execute<br/>async, delegates to tracer| D[trace result]
```

## Structural constraints

- Tracer lookup: loud failure — no silent fallback to a default tracer
- Config preparation: pure — no I/O, no observable side effects
- Execute: the only async phase; everything before it is synchronous

## Out of scope

- Caching results (caller responsibility)
- Selecting which tracer to use (caller provides the name)
````

## Branching example

When flow has conditionals, joins, or parallel paths, the same Mermaid syntax
handles it without any change of format:

````markdown
## Data flow

```mermaid
flowchart TD
    A[user config] --> B{preset named?}
    B -->|yes · apply the preset<br/>pure| E[resolved config]
    B -->|no · apply the defaults<br/>pure| E
    E -->|validate<br/>throws on malformed| F[validated config]
```
````
