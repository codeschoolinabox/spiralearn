# Archive — the socratize lens's home-directory plans, 2026-09-16

These four files were `~/.claude/plans/*.md`. **Home-directory plans are not
version-controlled**, so tombstoning them in place would have destroyed them
irrecoverably and any `git show` recovery command written into those tombstones
would have been a false promise. They are committed here verbatim so the
recovery command is real.

⚠ **They carry a `.md.txt` suffix, not `.md`.** They are verbatim and must not
be edited, and at least one would fail the repo's markdown lint as it stands
(the stage-4 handoff opens on a block quote rather than a heading). The suffix
keeps them out of `lint:md`'s `**/*.md` glob without touching either the files
or the repo-wide lint config.

**They are superseded and none of them binds.** The live resumption pointer is
[`../SOCRATIZE-LENS-MOTHBALL.md`](../SOCRATIZE-LENS-MOTHBALL.md), which carries
every still-binding element with its own loss ledger. Read these only to recover
an argument the mothball document summarized rather than copied.

| file                                       | what it was                                                                            | why it is superseded                                                                                                                         |
| ------------------------------------------ | -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `stage-4-socratize-lens-handoff.md.txt`    | the 2026-08-18 handoff that launched the workstream                                    | its `twin-doc: none`, its `facts.ast.ok` gate, its `itemsAt` naming and its named-open span-pick question were all overturned during Phase 0 |
| `you-will-build-the-drifting-crown.md.txt` | the RESUMPTION POINT after AR-1, plus the pre-AR-1 plan below its ⛔ SUPERSEDED banner | the plan body was overturned by AR-1's four rounds; the RESUMPTION POINT's rulings are copied into the mothball document                     |
| `you-are-opening-step-warm-horizon.md.txt` | the approved step-0.3 plan                                                             | executed and superseded by `d0be1a0b` and `7075ce09`                                                                                         |
| `LAUNCH-socratize-0.3.md.txt`              | the launch brief for step 0.3                                                          | absorbed verbatim into the mothball document's resumption prompt and standing constraints                                                    |

**Two further home-directory files were dropped without archiving**, because
each is a duplicate whose unique content is either one line or false:

- `you-will-build-the-drifting-crown.md.body.tmp` — **425 of its 426 lines are
  identical** to lines 245–670 of the archived
  `you-will-build-the-drifting-crown.md.txt` [measured 2026-09-16: `comm -12`
  over sorted lines → 425].
- `RESUMPTION-socratize-phase0.md` — a stale extract sharing 91 of its 142 lines
  with the same file's RESUMPTION POINT [measured: `comm -12` → 91], whose
  headline claim — _"Step 0.3 has NOT started"_ — has been false since
  `d0be1a0b`.

**This whole directory is droppable.** It exists for recoverability, not for
reference; deleting it costs nothing that the mothball document does not already
carry.
