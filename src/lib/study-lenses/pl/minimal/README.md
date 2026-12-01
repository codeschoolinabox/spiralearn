# minimal

The contracts' test-only programming language. A `minimal` program is **integers
separated by whitespace**, and nothing else:

```text
3 -1 20
```

It exists for two reasons. Each kind's conformance suite needs a member to be
proven against, and a suite proven only against a real language cannot be told
apart from that language's quirks. And the orchestrator needs a language whose
build can stop, so that a barred phase and its cause can be shown before any
real language is in place. `minimal` is small enough that every one of its
members can be read whole. No learner route reaches it.

This directory carries a `README.md` and no `DOCS.md`: it holds the language's
members and no machinery of its own.

## The language

- A **number** is an optional `-` followed by one or more digits. `7`, `-7` and
  `007` are numbers; `+7`, `7.5` and `seven` are not.
- A program is zero or more numbers separated by spaces, tabs or line breaks.
  The empty program is a program.
- Its **total** is the sum of its numbers; the empty program's is zero.

It has nothing to translate: no keyword, no builtin. Its canonical source is
always its source as written, under the identity map, and it is available in
every human language.

## What it has

| member               | where                                                                                           | what it is                                                                                 |
| -------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| its types            | [`types/`](./types/)                                                                            | its program type; it adds no field to the snippet                                          |
| its catalogs         | [`catalogs/`](./catalogs/)                                                                      | the labels of the `text` phase, which both of its modules declare, in English              |
| a module             | [`../../notations/minimal/`](../../notations/minimal/README.md)                                 | three phases, a reading stage that can fail, each number an entity, one evaluation offered |
| a second module      | [`../../notations/bare/`](../../notations/bare/README.md)                                       | one phase, nothing that can fail, no entity, no evaluation offered                         |
| one evaluator        | [`evaluators/total/`](./evaluators/total/README.md)                                             | accepts every program and refuses to run any; emits the `running-total` machine            |
| one notional machine | [`evaluators/total/running-total/`](./evaluators/total/notional-machine.md)                     | a running sum: one event per number, each with a diff                                      |
| one level            | [`../../notations/minimal/levels/naturals/`](../../notations/minimal/levels/naturals/README.md) | admits programs with no number below zero                                                  |

Its two modules and its level are directories of
[`../../notations/`](../../notations/README.md), each module with its own facts
and, where it words something alone, its own catalog.

Its **features** are two ids: `number`, which a program with any number uses,
and `negative`, which a program with a number below zero uses.

## What it lacks, on purpose

- **Anything to translate.** So the clauses of the embodiment contract on a pack
  and on the untranslated posture are not exercised here: the first language
  with a pack proves them.
- **A run.** Its one evaluator only refuses. An evaluator that runs is proven by
  its own tests against a fixture program, in the first language that has one —
  and so is the claim that the ids a running evaluator names resolve in the
  embodiment of a module that offers it. Here a number's id, `number:<index>`,
  is spelled alike by the `minimal` module and by the `running-total` machine's
  document, and no run puts the two together.
- **A lens of its own.** A language holds no lens; the test-only lens that reads
  its `minimal` module is
  [`../../lenses/minimal/`](../../lenses/minimal/README.md).

## Navigation

- Parent: [`../README.md`](../README.md) — the language axis.
- Its embodiment modules: [`../../notations/`](../../notations/README.md).
- The contracts its members are held to:
  [`../../contracts/`](../../contracts/README.md).
