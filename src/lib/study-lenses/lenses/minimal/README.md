# minimal — the test-only lens

A lens over the test-only language
[`minimal`](../../evaluators/minimal/README.md): it lists a program's numbers
and offers one action, which raises a new program. It exists so that the lens
contract's conformance suite is proven against a lens small enough to read whole
— one that mounts, unmounts, gates itself and raises. No learner route reaches
it.

No DOCS.md: no data crosses this module's files.

## What it declares

| declaration  | value                                                             |
| ------------ | ----------------------------------------------------------------- |
| `id`         | `minimal`                                                         |
| `reads`      | the `minimal` module, and no other                                |
| `draws`      | no machine                                                        |
| `translates` | nothing                                                           |
| `raises`     | yes                                                               |
| `config`     | none — it has no setting, and takes the cascade's result as it is |

## Its applicability

It applies to an embodiment the `minimal` module built — one whose facts that
module's guard accepts — whatever the UI's human language, and whether or not
the build was barred. It does not apply to an embodiment the `bare` or the
`commas` module built, or to another language's.

## What it shows, and what it raises

It reads one module, so it is mounted with one embodiment. Mounted, it renders
into the element it was given:

- the numbers that embodiment's facts hold, one per line, in order;
- where the embodiment has a barring edge, the cause's framing beneath them;
- one button, labelled from the lens's own catalog: **negate every number**.

Pressing the button builds a new program — the same numbers with each sign
flipped, separated by single spaces — through the `minimal` module, with the
pack and the posture the mounted embodiment carries, and raises the result. The
lens is told nothing back, and what it shows does not change: it goes on showing
the embodiment it was mounted with until it is mounted again. It fetches
nothing, so it never reads the translations root it is told, and it translates
into nothing, so it is handed no pack. It runs no evaluation and draws no place.

Unmounting removes everything it rendered and leaves the element empty.

## What it imports

The lens contract's types; the `minimal` module, to build through and for its
guard; and nothing of the orchestrator, of a level or of an evaluator.

## Navigation

- Parent: [`../README.md`](../README.md) — the lenses.
- The contract: [`../../contracts/lenses/`](../../contracts/lenses/README.md).
- The module it reads:
  [`../../embodiments/minimal/minimal/`](../../embodiments/minimal/minimal/README.md).
