# TOMBSTONE — superseded 2026-09-16

**The `scanme` workstream is MOTHBALLED. Resume from
[`./RESUME.md`](./RESUME.md), which is the only resumption pointer.**

This file was the Phase-1 launch prompt. Its binding material — the rulings, the
wrap-immune rulings census, the traps, the increment ordering, the reading
order, and the sandbox-checkpoint constraints — was **copied verbatim** into
`./RESUME.md` rather than summarized. Its open questions were all answered by
human rulings on 2026-09-11 and are recorded there as settled. Its measured
numbers were true for 2026-09-11 and are stale.

**Do not launch anything against this file.** Two of the things it told a reader
to do are now known to be wrong: it instructed running the sandbox checkpoint
**before** `ar-4`, which `DEV.md` contradicts and which `b07f0708` corrected;
and it published a four-SHA changeset for a campaign whose tree held nine at the
time, omitting `300e6e19`.

**Recover the full content:**

```sh
git show b07f0708:.planning-handoffs/scanme/PHASE-1-LAUNCH.md
```

The loss ledger for this absorption — absorbed-verbatim, adapted, and
dropped-as-discharged, each with its surviving home — is in the body of the
commit that created this tombstone.
