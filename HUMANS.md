# HUMANS.md — Operating Manual for the Human in the Loop

> **Audience: you, the human collaborator.** A light reference for how to best
> ai-dev with the checks, conventions and governance in this repository: what is
> yours to set and decide, what to check, and why the rules are the way they
> are, in a line or two each. The agent's rules are in `AGENTS.md`, which
> `CLAUDE.md` imports, and in the skills it indexes; the contributor reference
> is `DEV.md`; your style across all projects is `~/.claude/CLAUDE.md`. Nothing
> here is an agent instruction. The long per-rule rationale this file used to
> carry is in git: `git show 01357198:HUMANS.md`.

## Contents

- [The workflow, as a map](#the-workflow-as-a-map)
- [Words used here](#words-used-here)
- [What is yours](#what-is-yours)
- [Override grammar](#override-grammar)
- [Verification rituals](#verification-rituals)
- [Session sizing rules](#session-sizing-rules)
- [Model selection rules](#model-selection-rules)
- [Plan-clutter discipline](#plan-clutter-discipline)
- [Tools and guardrails](#tools-and-guardrails)
- [What NOT to delegate to the agent](#what-not-to-delegate-to-the-agent)
- [Field protocols](#field-protocols)
- [Governance rationale](#governance-rationale)
- [Update triggers](#update-triggers)

---

## The workflow, as a map

Your chart of 2026-10-02, brought up to the current skills. It is a map, not the
rule: where it and a linked section disagree, the section wins. Every check is
pass → next stage, fail → fix or reroll; FIX = nameable in one sentence; REROLL
= crosses the sketch, the same failure twice, or green by guessing; HUMAN = the
same signal twice, a sixth reroll, or a reviewer's PAUSE. Deterministic local
checks run before anything that spends tokens.

```mermaid
flowchart TD
    S["SESSION START · repo-facts baselines · plan mode + Plan agent + alignment check · a successor: a short plan, its predecessor's baselines at an unmoved tip<br/>your dials: ddd · tests · review · security · batch · batch-review · worker · worker-review · plan"] --> K{kind of work?}
    K -->|"A · new code"| DA{ddd?}
    K -->|"B · change to existing code"| DB{ddd?}
    K -->|"C · docs / governance / prose"| C1
    K -->|"D · move / split / rename"| D1
    K -->|"outside Phase 0 · a trivial fix or a correction"| T1
    DA -->|on| A0
    DB -->|on| B0
    DA & DB -->|off| LQ

    subgraph L["LITE PHASE 0 · ddd off"]
        LQ["the asks: dials · the larger version · ambiguities · spike where required"] --> L0["ONE-SHOT the .ts artifacts only: types · stubs = JSDoc + signature + own types<br/>tests skipped: name.test.ts · name.property.test.ts or a JSDoc opt-out<br/>no README / DOCS / twins"]
        L0 --> L1[STATIC GATE]
        L1 -->|pass| L2[whole unit run vs baseline]
        L2 -->|pass| L3{{"REVIEW · fresh · review dial<br/>opt-out reasons valid"}}
        L3 -->|pass| L4[COMMIT]
        L1 & L2 & L3 -->|fail| LF{"fix or reroll? · the author decides"}
        LF -->|FIX| L1
        LF -->|REROLL| L0
        LF -->|HUMAN| LH[[human]]
    end

    subgraph A["A · PHASE 0 · ⇉ across independent modules, one agent each"]
        A0["common ground, then the asks: dials · twin ask · the larger version · ambiguities<br/>spike where a contract rests on an outside tool"] --> A1["ONE-SHOT the feature<br/>README + glossary · twins owed · DOCS sketch where data crosses files, else the no-DOCS line<br/>types · stubs = signature + own types + JSDoc with exact rules and opt-outs + a body that throws<br/>tests skipped: name.test.ts · name.property.test.ts or a JSDoc opt-out<br/>DAG + brief template"]
        A1 --> A2[STATIC GATE]
        A2 -->|pass| A4[whole unit run vs baseline]
        A4 -->|pass| A3{{"REVIEW · fresh · checklists 1 + 2 + 3<br/>opt-out reasons valid<br/>first: your answer to a reading that could reverse the work"}}
        A3 -->|pass| A5[COMMIT Phase 0]
        A5 --> A6{{"HUMAN GATE · artifacts, rules and suites included · DAG · brief template · readings"}}
        A2 & A3 & A4 -->|fail| AF{"fix or reroll? · the author decides"}
        AF -->|FIX| A2
        AF -->|REROLL all artifacts| A1
        AF -->|HUMAN| AH[[human]]
        A6 -->|changes asked| A1
        A6 -->|approved| A7["the same session · RESUMPTION POINT current (on trial)"]
    end

    subgraph B["B · DELTA PHASE 0"]
        B0["common ground on a contract change · the asks · spike where required<br/>ONE-SHOT only the touched artifacts · migrate-on-touch<br/>live tests stay live"] --> B1[STATIC GATE]
        B1 -->|pass| BR{"touched anything runnable?<br/>code · types · tests"}
        BR -->|yes| BU[whole unit run vs baseline]
        BU -->|pass| B2
        BR -->|no| B2{{"REVIEW · fresh · the checklists of the kinds touched<br/>first: a cold read of a touched README, DOCS or twin · your answer to a reading that could reverse the delta"}}
        B2 -->|pass| B3[COMMIT delta]
        B1 & BU & B2 -->|fail| BF{"fix or reroll? · the author decides"}
        BF -->|FIX| B1
        BF -->|REROLL| B0
        BF -->|HUMAN| BH[[human]]
        B3 --> B4{"contract changed · a reading listed · a twin answer late · a mid-build delta changed the README, DOCS or types?"}
        B4 -->|yes| B5{{HUMAN GATE}}
        B5 -->|changes asked| B0
    end

    A7 --> P1
    B4 -->|no| P1
    B5 -->|approved| P1
    L4 --> P1["fanout skill: baselines measured · decomposition checked context-free · the build before the first worker"]
    P1 --> PA{{"human approval of the DAG + brief template · at the gate, or in plan mode where none fired"}}
    PA -->|changes asked| P1
    PA -->|approved| SP["orchestrator spawns a FRESH tdd-worker per function (per wave batch at batch: wave; a reroll always per function), serial only along type edges<br/>brief: README + DOCS sections it touches + a twin section its JSDoc cites · types · its own and its callees' stubs · callees' tests on request · attempt digest, empty at first"]
    SP --> W1

    subgraph CL["CLUSTER · ⇉ one fresh worker per function or wave batch, never the orchestrator · steps 3–8 run cheapest first, the first failure stops the run, each pasted with its output · signal: lines"]
        W1["1 un-skip the function's test files"] --> W2["2 ONE-SHOT the function<br/>may grow into name/index.ts + helpers"]
        W2 --> W3[3 STATIC GATE]
        W3 -->|pass| W4["4 example + property tests, twice, shuffled (both seeds printed) + coverage on the first run"]
        W4 -->|pass| W5["5 coverage gate: every uncovered line or branch closed by a test, never only explained"]
        W5 -->|pass| TA{tests?}
        TA -->|full| W6["6 long fast-check runs · not run yet: no long-run script in package.json"]
        W6 -->|pass| FZ["7 FUZZ · not built yet: joins full once Jazzer.js is in package.json"]
        FZ --> W8["8 STRYKER on own file, unless the JSDoc opts out · every surviving mutant killed by a test or proven equivalent"]
        TA -->|examples| GR
        W8 -->|pass| GR["green · no open signal · handback to the orchestrator<br/>with its red-first: and checklist 4: parts"]
        W3 & W4 & W5 & W6 & W8 -->|"fail · latest signal: lines"| UT{"update tests: a red-first test for the failure,<br/>counterexample or survivor, cited to an artifact sentence?<br/>red shown in the worker's sandbox, never in the worktree"}
        UT -->|"cited, or no test owed"| WF{"fix or reroll? · the worker decides"}
        UT -->|uncited = new contract| FL[["FLAG → orchestrator → human → Phase 0 delta"]]
        WF -->|"FIX · same worker, only the latest output"| W3
        WF -->|REROLL| RR["report REROLL + one digest line: approach tried, failing signals"]
        GR -.->|"user-visible · before step 9"| SB[["🔍 FLAG → orchestrator observes, records → resume · you first only where 🔍 human"]]
    end
    FL -.->|"a mid-build delta"| B0
    J -.->|"a mid-build delta"| B0
    RR --> TW{"tripwire on the digest · the orchestrator decides:<br/>same signal twice, or a sixth reroll?"}
    TW -->|no| SP
    TW -->|yes| WH[[human via orchestrator]]
    GR --> W9{{"9 REVIEW · checklist 4, fresh, spawned by the orchestrator · worker-review dial<br/>input: signal: lines + red-first: and checklist 4: parts + the pasted outputs · one fix round<br/>a report missing a part or a section its brief names to read, short a result, or whose red-first: does not match the added tests, sent back first"}}
    W9 -->|"findings · resume the worker"| UT
    W9 -->|PAUSE| WH
    W9 -->|pass| W10["10 COMMIT · per-commit security trigger · DONE report: signal: lines, each added test with what it caught and its citation"]
    W10 --> J["orchestrator: re-runs the brief's commands · trigger over the commit · seam read at each DAG join · tallies signals → sensor proposals"]
    J -->|seam broken| UT

    subgraph C["C · DOCS / GOVERNANCE · ⇉ one agent per file"]
        C1["EDIT IN PLACE · keep it current and true · lossless-editing only for a re-drafted section, every drop listed<br/>governance surface only on the human's instruction"] --> C2["STATIC GATE + check:governance · test:hooks · typecheck:scripts where they apply"]
        C2 -->|pass| C3{{"REVIEW · checklist 6, fresh, with its security item"}}
        C3 -->|pass| C4["COMMIT · per-commit security trigger"]
        C2 & C3 -->|fail| CF{"fix or reroll? · the author decides"}
        CF -->|FIX| C2
        CF -->|"REROLL from the original text"| C1
        CF -->|HUMAN| CH[[human]]
    end

    subgraph D["D · TRANSPORT · ⇉ across independent subtrees"]
        D1["copy → modify in place · every drop listed in the plan file"] --> D2[STATIC GATE]
        D2 -->|pass| D3[whole unit run]
        D3 -->|pass| D4{{"REVIEW · checklist 7, fresh · with checklist 6 for a governance document"}}
        D4 -->|pass| D5["COMMIT · per-commit security trigger"]
        D2 & D3 & D4 -->|fail| DF{"fix or reroll? · the author decides"}
        DF -->|FIX| D2
        DF -->|REROLL| D1
        DF -->|HUMAN| DH[[human]]
    end

    subgraph O["OUTSIDE PHASE 0 · DEV.md § Phase 1"]
        T1["red → green → refactor → lint · self-review"] --> T2["STATIC GATE + unit run"]
        T2 -->|pass| T3{{"REVIEW · fresh · the commit's node, with checklists 2 · 3 · 4 as its change touches"}}
        T3 -->|pass| T4["COMMIT · per-commit security trigger"]
        T2 & T3 -->|fail| TF{"fix or reroll? · the author decides"}
        TF -->|FIX| T2
        TF -->|REROLL| T1
        TF -->|HUMAN| TH[[human]]
    end

    J --> V1

    subgraph VB["AFTER THE LAST DONE · one-shot § After the last DONE"]
        V1["browser-split tests un-skipped · npm run test:browser until it passes"] --> VR{{"the un-skip commit's review · checklist 3, fresh"}}
        VR --> V2["build again · compare every file's hash with the build before the first worker"]
        V2 --> V9{"a changed page outside the known per-build files?"}
        V9 -->|yes| VS[["🔍 checkpoint · the human looks at the changed output"]]
        VS -->|unexpected change| VF["fix commits through the same path's gates"]
        V1 & V2 -->|fail| VF
        VF --> V1
    end
    V9 -->|no| DC
    VS -->|as expected| DC
    C4 & D5 & T4 --> DC["the session's deterministic checks, re-run against the baseline"]
    DC --> SL1
    DC -->|"fail, where green at baseline"| DCF["fix commits through the same path's gates"] --> DC
    VR -->|findings| VF

    subgraph SC["SECURITY · the trigger runs on every commit; a review only at a level the human sets"]
        SL1{"security dial · the human's, per piece of work"}
        SL1 -->|off| SOK[screening done]
        SL1 -->|diff| SR1{{"reviewer: changed lines against the threat models"}}
        SL1 -->|trace| SR2{{"reviewer: data flow traced from untrusted input to sinks"}}
        SR1 & SR2 -.->|if available, findings only add| ICE["/security-review · /code-review"]
        SR1 & SR2 -->|pass| SOK
        SR1 & SR2 -->|findings| SX["fix commits through the same path's gates"]
        SX --> SV{{"re-verified by the reviewer that raised them"}}
    end
    SV --> DC

    SOK --> FR{{"FULL REVIEW · checklist 8, fresh, over the session's SHA list · split by range only for a large list"}}
    FR -->|"BLOCKER · IMPORTANT findings (a MINOR one logged)"| FX[fix commits through the same path's gates] --> FV{{"re-verified, where a fix changed code or a test, by the reviewer that raised them"}}
    FV --> DC
    FR -->|pass| HO["handoff · checklist 5, fresh"]
    HO --> PUSH["the merge gate (this session's, or that of the successor its handoff names): check:merge ready + its full review → git merge --no-ff, worktree:remove, git branch -d<br/>npm run check:push-coverage, by hand → owed reviews run, listed SHAs to the human<br/>'ready to push' → the human pushes · no pre-push hook is built yet"]
    classDef default fill:#eeeeee,stroke:#888888,color:#1a1a1a
    classDef human fill:#fde2b8,stroke:#b8660b,color:#1a1a1a
    classDef agent fill:#d6e6ff,stroke:#2f5fa7,color:#1a1a1a
    classDef review fill:#eadcfb,stroke:#6a3fa0,color:#1a1a1a
    classDef script fill:#d5f2d5,stroke:#2e7d32,color:#1a1a1a
    class A6,B5,PA,LH,AH,BH,TH,CH,DH,FL,SB,WH,VS,PUSH human
    class S,LQ,A0,B0,L0,A1,W1,W2,T1,C1,D1,A7,P1,SP,RR,J,UT,HO,VF,SX,FX,DCF agent
    class ICE,L3,A3,B2,W9,C3,D4,T3,VR,SR1,SR2,SV,FR,FV review
    class L1,L2,A2,A4,B1,BU,W3,W4,W5,W6,FZ,W8,C2,D2,D3,T2,V1,V2,DC,L4,A5,B3,W10,C4,D5,T4 script
```

**Legend.** Colour says who spends what; shape says what kind of step it is.

| Colour | Who                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | Tokens?                    |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| orange | you: a gate, a FLAG, a 🔍 checkpoint, a PAUSE, the push                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | your time, no agent tokens |
| blue   | the agent working: asks, one-shots, fixes, the orchestrator, the handoff                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | yes                        |
| purple | a fresh reviewer, on your `review` dial's model — step 9's on your `worker-review` dial's                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | yes — a spawn each         |
| green  | a deterministic script or git: static gate, tests, coverage, Stryker, commits with their hooks and the security trigger                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | no                         |
| grey   | a decision or a state, no work of its own. Each "fix or reroll?" is the call of the agent that ran the step: in the cluster, the worker's ([`one-shot` § Fix or reroll](./.claude/skills/one-shot/SKILL.md#fix-or-reroll)); elsewhere, the author's ([`phase-0` § Fix or reroll](./.claude/skills/phase-0/SKILL.md#fix-or-reroll) for Phase 0; [DEV.md § Phase 1](./DEV.md#phase-1-tdd-implementation) step 7b outside Phase 0). A reviewer gives findings and a verdict; its PAUSE comes to you, and so do the tripwire (the orchestrator's call), every FLAG and the other stops in [What stops work until you answer](#what-is-yours) | no                         |

| Shape                | Meaning                                                                  |
| -------------------- | ------------------------------------------------------------------------ |
| rectangle            | a step that does work                                                    |
| hexagon `{{ }}`      | a review or your gate (a rectangle can fail too: every static gate does) |
| diamond `{ }`        | a decision                                                               |
| double-edged `[[ ]]` | the work stops and comes to you                                          |
| dotted edge          | a FLAG or a delta that leaves the normal flow, or an optional extra      |

- **STATIC GATE** (own files):
  [`phase-0` § The static gate](./.claude/skills/phase-0/SKILL.md#the-static-gate)
  — under `src/lib/study-lenses/**`, `npm run lint:fix:study-lenses -- <files>`
  → `npx prettier --write` on own files → `npx tsc --noEmit` (and
  `npm run typecheck:scripts` for a file under `scripts/`) → `npx eslint` →
  `npx markdownlint-cli2 --no-globs <your .md files>` →
  `npm run lint:prose -- <your .md files that DEV.md § Prose binds>` (an added
  sentence over 30 words warns, over 45 blocks;
  [DEV.md § Prose](./DEV.md#prose)) → `npm run lint:names` →
  `npx prettier --check`.
- **Git hooks:** pre-commit and pre-merge-commit refuse a commit recording a
  file prettier would reformat or cannot parse, in the shared tree and in an
  agent worktree `worktree:make` made; no hook checks the commit message.
- **Steering loop:** workers copy their `signal:` lines into DONE; the
  orchestrator tallies them across functions and, when a signal recurs, proposes
  a new sensor (a lint rule, a test) first and a guide line last; you decide.
- **Where each part binds:**
  - session start — [AGENTS.md § Session Start](./AGENTS.md#session-start);
  - the kinds of work and the paths —
    [`phase-0` § Which path](./.claude/skills/phase-0/SKILL.md#which-path),
    [§ Asks before the Phase-0 one-shot](./.claude/skills/phase-0/SKILL.md#asks-before-the-phase-0-one-shot),
    [§ Path A](./.claude/skills/phase-0/SKILL.md#path-a--a-new-module),
    [§ Path B](./.claude/skills/phase-0/SKILL.md#path-b--a-delta-phase-0),
    [§ The lite Phase 0](./.claude/skills/phase-0/SKILL.md#the-lite-phase-0);
  - the reviews —
    [`adversarial-review` § Review nodes](./.claude/skills/adversarial-review/SKILL.md#review-nodes)
    and [its checklists](./.claude/skills/adversarial-review/checklists.md);
  - the fan-out — [the `fanout` skill](./.claude/skills/fanout/SKILL.md);
  - the cluster and after it —
    [`one-shot` § The cluster](./.claude/skills/one-shot/SKILL.md#the-cluster),
    [§ After the last DONE](./.claude/skills/one-shot/SKILL.md#after-the-last-done);
  - transport and re-drafted sections —
    [the `lossless-editing` skill](./.claude/skills/lossless-editing/SKILL.md#scope);
  - security, the full review and the coverage check —
    [`adversarial-review` § A pass per commit and a coverage check before a push](./.claude/skills/adversarial-review/SKILL.md#a-pass-per-commit-and-a-coverage-check-before-a-push),
    [§ Security review](./.claude/skills/adversarial-review/SKILL.md#security-review),
    [§ The full review](./.claude/skills/adversarial-review/SKILL.md#the-full-review),
    [scripts/README.md § Push coverage check](./scripts/README.md#push-coverage-check);
  - the handoff — [the `handoff` skill](./.claude/skills/handoff/SKILL.md);
  - a change outside Phase 0 —
    [DEV.md § Phase 1: TDD Implementation](./DEV.md#phase-1-tdd-implementation);
  - worktrees, merging and pushing —
    [AGENTS.md § Git Policy](./AGENTS.md#git-policy).

---

## Words used here

- **Phase 0** — before any code: the README with its glossary, the twin ask, the
  types, a DOCS sketch where one is owed, and each function's stub with its
  exact rules and its tests, skipped. It is reviewed and committed, then your
  gate follows on path A, and on path B when its step 6 fires.
- **Path A, path B, lite** — Phase 0 for a new module, for a change to existing
  code, and at `ddd: off` (no README, DOCS or twins, no gate).
- **The DAG** — the dependency graph the types define; it decides what runs in
  parallel.
- **Fan-out, the cluster** — one fresh `tdd-worker` per function along the DAG
  (per wave batch at `batch: wave`), each running the cluster's ten steps:
  un-skip, one-shot, the deterministic checks cheapest first, the review, the
  commit.
- **Wave batch** — at `batch: wave` or `batch-review: wave`, up to four
  functions of one wave and module, ready together, each through its own gates
  to its own commit. At `batch: wave` one fresh worker one-shots them; at
  `batch-review: wave` one reviewer reads those awaiting review when it spawns,
  one verdict each.
- **Fix, reroll, tripwire** — a fix keeps the worker; a reroll starts a fresh
  one; the tripwire brings the function to you when one `signal:` line (a
  check's machine-named failure) repeats or a sixth reroll would start, a
  wave-batch worker's context hand-off not counted.
- **DONE, BLOCKED, FLAG** — a worker's reports: verified and committed; cannot
  finish; needs your decision.
- **PROCEED, CONSIDER, PAUSE** — a reviewer's verdicts: continue; apply or
  decline each fix it proposes, then continue; stop and bring it to you.
- **Review node, checklist, AR-1 to AR-5** — a review node is a point where a
  fresh reviewer reads one kind of artifact against its checklist (1 README and
  twins … 8 the full review); in older commits and handoffs, AR-1 to AR-4 name
  checklists 1 to 4, and AR-5 the full review.
- **Twin document** — a written model the work owes: `machine` (a document
  beside the README), `user` (a `ux/` directory) or `data` (a document, or a
  section of the README when small); `twin-doc: none`, the usual answer, owes
  none.
- **Settings line** — the one line of a commit message after its subject; it
  records every dial.
- **Session plan, ledger** — the plan file under `~/.claude/plans/`; its ledger
  records SHAs, verdicts, trigger lines and, for a move or a re-drafted section,
  what was dropped. Under each verdict, each review point has a line of its own.
- **Standing rulings** — your answers to asks that recur, kept in the plan and
  carried into each new plan file. The agent reads them before it asks you
  anything.
- **`(planned)`** — the marker beside a member a README or DOCS describes but
  that is not built yet, removed once the member is built.
- **Seam** — where one function's output feeds another's.
- **Property tests, Stryker** — tests over generated inputs of a stated
  property; mutation testing, which checks the tests fail when the code is
  changed slightly.
- **Sandbox root** — the scratchpad folder a reviewer or a worker may write in,
  a worker's red-first copies among them; the session end lists them for you to
  delete.

---

## What is yours

- **The dials**, set per piece of work and recorded on every commit's settings
  line, an unset one at its default
  ([the `commit` skill § The settings line](./.claude/skills/commit/SKILL.md#the-settings-line)):
  `ddd` (`on`; `off` takes the lite path), `tests` (`full`: properties and
  Stryker; `examples` turns both off), `review` (the model every review runs on;
  the session's own by default), `security` (`off`, `diff` or `trace`; `off` by
  default), `batch` and `batch-review` (`function` by default; `wave` lets one
  worker write, or one reviewer review, a wave batch — never suggested by the
  agent), `worker` (the model every `tdd-worker` runs on; `sonnet` by default)
  and `plan` (the model the Plan-agent pass and the decomposition and pre-review
  checks run on; the session's own by default). `review` covers every review but
  step 9's: `worker-review` is the model step 9's review of a worker's code runs
  on, your `review` value by default. The agent asks, at a Phase 0, for each one
  you have not set, recommending its default, and your silence takes the
  default.
- **The twin ask**, at Phase 0: whether this work owes a twin document, and on
  "yes", which model. Silence records `twin-doc: none` — unless a twin's file or
  directory is already in the tree, whose value silence keeps.
- **The larger version**, at a Phase 0 with a learner in its path: one offer
  beside the scoped one, yours to take, and on any work whenever you ask for
  one; silence takes the scoped version.
- **The foundation**, before a round of design asks: the agent proposes the
  principle you decide from and its own stance. You confirm or correct each
  numbered sentence, and only you do
  ([the `common-ground` skill](./.claude/skills/common-ground/SKILL.md)).
- **Your gate** after Phase 0: always on path A; on path B when its step 6 fires
  ([`phase-0` § Paths A, B and lite](./.claude/skills/phase-0/SKILL.md#paths-a-b-and-lite));
  never on the lite path. You read the README, any DOCS, the types, the stubs
  with their rules and opt-outs, the skipped suites, the DAG and the brief
  template — approving the types is approving what runs in parallel. Unless you
  have switched it off, where another session started the one that wrote the
  Phase 0, that parent stands in for you at this gate, on PROCEED or a CONSIDER
  resolved — but a gate carrying a reading of the one-shot's left unanswered
  still comes to you
  ([AGENTS.md § Two-Tier Autonomy](./AGENTS.md#two-tier-autonomy)); "delegation
  off" brings it back to you.
- **What stops work until you answer:**
  - a reviewer's PAUSE;
  - a FLAG: a user-visible change you marked `🔍 human`, or whose observation
    the agent cannot name, take, see or judge, or the plan never named; a test
    that adds to the contract; an inter-file contract change; a twin divergence;
  - the tripwire;
  - an ambiguity the lite path's one-shot, or a mid-build delta that fires no
    gate, finds, and every question put to you whose rule states no default, for
    the work that depends on it ([› DEV.md and AGENTS.md](#devmd-and-agentsmd));
  - a REROLL line whose failing signals are not `signal:` lines or whose tests
    fall outside the function's test files;
  - an unproven or contested equivalent mutant;
  - the 🔍 checkpoint when the build after the last DONE changed a page;
  - a file a reroll left that HEAD lacks, for you to delete.

  The FLAGs' full list is
  [`one-shot` § Reports](./.claude/skills/one-shot/SKILL.md#reports); the
  REROLL-line check is
  [`fanout` § 6](./.claude/skills/fanout/SKILL.md#6-the-orchestrators-duties-through-the-wave)'s,
  the 🔍 checkpoint
  [`one-shot` § After the last DONE](./.claude/skills/one-shot/SKILL.md#after-the-last-done)'s.

- **What you may always ask for:** a full review round, at any time; the points
  a review declined, in the session plan; after checklist 4's PAUSE on an
  uncommitted change, discard-and-retry or a patch is your call; nothing
  mechanical checks that a levelled security review ran, so ask for its line in
  the ledger.
- **Coaching:** insist on plan mode for non-trivial work, most of all when the
  agent is confident; after a CONSIDER, check each proposed fix was applied or
  declined with a reason, not just claimed; never let an agent override a PAUSE;
  when it says "ready for review", ask whether it ran the code, triggered the
  feature and saw the result.
- **Only you:** push and rewrite history
  ([AGENTS.md § Git Policy](./AGENTS.md#git-policy)) — an agent merges its own
  branch behind the gate there, removes its own merged worktree and branch,
  abandons its own unmerged one with its tip reported first, and deletes its own
  files as § Git Policy gives — and run every other deletion (a worktree outside
  `.worktrees/<branch>`, a harness-made one; a file a reroll left; an untracked
  or newly staged file in the shared tree), the remove command reaching only a
  merged `.worktrees/<branch>`; waive a review, the Plan-agent pass, a handoff's
  context-free check or plan mode; and instruct any edit to governance surface —
  `CLAUDE.md`, `AGENTS*.md`, `DEV.md`, `.claude/agents`, `.claude/skills`,
  `.claude/hooks`, `.claude/settings.json`
  ([AGENTS.md § Orchestrated delegation](./AGENTS.md#orchestrated-delegation)).
- **Before a push:** the agent runs `npm run check:push-coverage` before it
  tells you a branch is ready, and gives you its listing (you can run it too).
  An **owed** commit gets a security review at its level before the push, unless
  a session plan records one; a **listed** commit is yours to decide — review
  it, or push it as it is; the listing prints why each is listed, and an
  unlisted one needs nothing
  ([scripts/README.md § Push coverage check](./scripts/README.md#push-coverage-check)).
  The two choices named for a listed commit stand as written (S4b-R524, under
  [› DEV.md and AGENTS.md](#devmd-and-agentsmd)).

---

## Override grammar

Only you use these phrases; an agent that drafts one is rationalizing a skip —
push back. Close paraphrases count ("skip the alignment check");
reinterpretations do not ("let's just go" is not "skip plan mode").

- **"skip plan mode"** — straight to execution.
- **"skip alignment check"** — the alignment checkpoint from
  `~/.claude/CLAUDE.md`.
- **"skip checklist 3 this increment, my call"** (or any checklist, or the full
  review) — one review off
  ([`adversarial-review` § Review nodes](./.claude/skills/adversarial-review/SKILL.md#review-nodes));
  nothing mechanical catches a skipped full review, so catch yourself (S4b-R549,
  under [› adversarial-review](#adversarial-review)).
- **A dial phrase** — **"tests: examples this campaign, my call"**, **"review:
  sonnet this increment, my call"**, **"batch: wave this module, my call"**: a
  dial set leaner than its default, for a scope you name.
- **"override and proceed"** — you acknowledge a flagged risk.
- **"trivial fix mode"** — a typo, lint or format fix in one file with no
  public-API surface; it does not apply to a public type, an exported signature,
  a peer-file contract or a DOCS data flow, and Always Works™ still applies.
- **"delegation off"** / **"delegation on"** — in any session: whether a parent
  stands in for you at its sessions' three delegated gates
  ([AGENTS.md § Two-Tier Autonomy](./AGENTS.md#two-tier-autonomy)); on until you
  say off.
- **"meta mode"** — planning or reading, no code expected.
- **"explore only, no edits"** — research; read and report.
- **"script fan-out, my call"** — authorizes the probe run of a script-driven
  fan-out, which stays blocked until that probe measures its preconditions
  ([AGENTS.md § Execution mechanics](./AGENTS.md#execution-mechanics)).

**What the agent may ask:** the one batched ask before ExitPlanMode — at a Phase
0, each dial you have not set, named at its default, the twin ask, the larger
version where a learner is in the work's path, and every ambiguity it found,
with the plan's readings in the same batch — and, in every plan's batched ask
and its last message to you, each reading of its own, never left only in a list,
and in a batched ask the older marks of each area of this file its work touches
([DEV.md § Ruling provenance](./DEV.md#ruling-provenance)). Before that batched
ask comes the common-ground conversation, where
[its skill](./.claude/skills/common-ground/SKILL.md#when) calls for it. An ask
that names a value leaner than the default — _"shall we run this one at
`review: sonnet`?"_ — is drafting your phrase: push back on it. Reading you the
twin ask's whole closed value set is not a menu; a subset would be. Every
override is visible in the conversation or the session plan. A phrase you need
that is not here belongs in this list, added after the session. The dial
phrases' form, with their two slots, stands as written, and reading out a dial's
whole value set is a menu, only the twin ask's being exempt (S4b-R517 and
S4b-R525, under [› DEV.md and AGENTS.md](#devmd-and-agentsmd)).

**What the agent does not ask again:** an ask its plan's standing rulings
already answer, but for the twin ask. A term it would coin comes to you once per
campaign, after it searched for the domain's own word. It puts its asks with
AskUserQuestion, their context in the message before
([AGENTS.md § Two-Tier Autonomy](./AGENTS.md#two-tier-autonomy)).

---

## Verification rituals

The agent claims; you verify.

**After a Phase 0:** were you actually asked the twin ask? A skipped ask and an
unanswered one look the same in the record, so you are the only check. Were you
offered the larger version, where a learner is in its path? An offer never made
reads as "none taken" in the reach trial. Then: the glossary is inside the
README. A DOCS exists, or the README's no-DOCS line holds (no function in one of
the module's files calls one in another). Every twin the `twin-doc` value names
exists, and the review that read the README was handed every one of them. The
stubs throw and carry their rules and opt-outs, and the suites arrive skipped in
the Phase-0 commit. The review's line is in the session plan's ledger. The
commit carries its settings line — amend is forbidden, so a missing one is
missing forever. On a delta that touched a README, DOCS or twin, a cold-read
line comes before the review's line. A reading that could reverse the delta was
put to you before that review, not at your gate.

**After an increment:** did the tests run (`npm run test path/to/test` is one
command)? Is the diff only what was specified?

**After a fan-out:** the commits come per subtree, each with SHA and message;
the safe revert unit is the subtree, and reverting is yours. Spot-check one seam
where two subtrees meet.

**After a re-drafted section of a document:** ask for the drop list and the two
cold-reader reports; an ordinary edit, made sentence by sentence, has neither
([the `lossless-editing` skill](./.claude/skills/lossless-editing/SKILL.md#pivot-not-summary)).
A rewrite that reads cleaner and shorter is the tell: that is what loss looks
like.

**After a refactor or a sandbox checkpoint:** behaviour unchanged, full suite
green with no new skips; each phase a module's DOCS names still exists in its
source; in the browser, you saw what the agent said you would.

**Any time:**

- A repo-state claim with no command behind it is the tell — ask "which
  command?" ([DEV.md § Sourced claims](./DEV.md#sourced-claims)).
- "You ruled X" with no citation is the other tell — ask where it is written:
  beside its rule in [§ Governance rationale](#governance-rationale)
  (`git grep -n -F '<id>' -- HUMANS.md`), in a session plan for a ruling on one
  piece of work; a module rule's ruling is not recorded, so ask for the rule's
  own text. For an older ruling,
  `git log --follow -G '<a few words of the rule, from one line, with no quote mark or regex metacharacter>' -p -- <file>`
  lists the commits behind a rule, and `git log -F --grep '<id>'` finds a commit
  before `9487853f` whose body applied it
  ([DEV.md § Ruling provenance](./DEV.md#ruling-provenance) has the rest). An
  agent has invented one before.
- Ask the agent to re-run every command its documents publish, in one turn:
  published numbers drift, and running them is what catches it.
- Of any review of more than a file or two, and at your gate after a Phase 0
  that covers several deltas' documents, ask: was it read whole, or split? A
  split owes a `whole read` line in the ledger, and so does such a gate unless
  one reviewer had already read all its documents together
  ([`adversarial-review` § Review nodes](./.claude/skills/adversarial-review/SKILL.md#review-nodes));
  "each group was read whole" is not that.
- Under each review line in the ledger, each point has its own short line.
  "Points 1–19 applied" is the tell: nobody can check what such a line records.

---

## Session sizing rules

- **One plan's Phase 0 work per session** — on trial, the session that wrote it
  goes on, after your gate, to run its workers, its RESUMPTION POINT current at
  the gate. A new Phase 0 the approved plan did not list, surfacing mid-build,
  goes to a fresh session, while a delta the plan lists stays in the session,
  and so does a mid-build delta that fires no gate; pushing through is your
  call.
- **No size bound** — no context size is a reason to hand off: a session runs on
  through compaction, its RESUMPTION POINT kept current, and resumes after a
  summary without stopping to check with you; only the handoff tests (design
  ahead, absorbed reconciliations, a repeated lesson) and a context the agent
  judges unhelpfully cluttered, the slip that shows it named, call one
  ([the `handoff` skill § Handoff agency](./.claude/skills/handoff/SKILL.md#handoff-agency--the-agent-owns-the-call)).
  The context gauge (a UserPromptSubmit hook,
  [scripts/README.md § Context gauge](./scripts/README.md#context-gauge)) still
  reports a size from its bound; it asks nothing. Trust the statusline over the
  agent's self-report.
- **A handoff is the plan's RESUMPTION POINT** — a short pointer, about 100
  lines, the rest in the plan's own sections — checked by a context-free reader;
  plan file plus git history is enough for routine increments.
- **A successor continues** — it writes a short plan citing the steps you
  approved, with no second Plan-agent pass, for you to approve, and adopts its
  predecessor's baseline at an unmoved tip
  ([the `handoff` skill § Cold-start handoffs](./.claude/skills/handoff/SKILL.md#cold-start-handoffs));
  a step it words itself takes a full plan.
- **After a governance change**, start a fresh session before the next spawn —
  or, for an `AGENTS.md` change only, run `/compact`: a spawn holds the
  `CLAUDE.md` and `AGENTS.md` text its session launched or last compacted with.

---

## Model selection rules

- **The strongest tier (Opus, or Fable) for design:** Phase 0, its rules and
  suites included, plan authoring, hard or cross-cutting refactors.
- **Sonnet for the workers** by default, the `tdd-worker` pin, and whatever your
  `worker` dial sets. Their step-9 reviews run on your `worker-review` dial's
  model. Your other reviews run on your `review` dial's, and the Plan-agent
  pass, the decomposition check and a brief's pre-review checkers on your `plan`
  dial's (the handoff check is a review, on `review`). A Fable session with a
  Fable Phase 0 and Opus workers reviewed on Opus is `review: fable`,
  `worker: opus` and `worker-review: opus`. An Opus Phase 0 under a Fable
  session is launching on Opus and switching to Fable at the Phase-0 gate. At
  the `review`, `worker-review` and `plan` dials' defaults, keep the session at
  the tier its own validators and reviews should run at — a cheaper session buys
  cheaper reviews. Sonnet also for lint and format cleanup, single-file fixes,
  routine doc edits and Explore reads; Haiku for moves, renames and trivial
  reads.
- **Switch tier at a clean commit boundary, and tell the agent:** it cannot see
  the switch, since its environment block goes stale at that event. A downgrade
  with work standing fires a full review, at the dial's default on the
  pre-switch model; an upgrade needs none.
- **Reasoning effort is yours:** a parent sets each session it started to `high`
  when it starts it and `medium` once it approves its plan, the app asking you
  where it does; a plan you approve, or a re-entry into plan mode, you set in
  the app ([DEV.md § Sub-model dispatch](./DEV.md#sub-model-dispatch)). A
  subagent's effort is not set: whether a spawn inherits it has never been
  measured.

The reasoning lives in
[DEV.md § Sub-model dispatch](./DEV.md#sub-model-dispatch).

---

## Plan-clutter discipline

A live plan is what we are doing now, not what we considered — its ledger of
SHAs, verdicts, drops and work rulings is part of what is live. When a decision
lands, prune the rejected alternatives and the history to git; on resume, ask
whether a cold agent could act from the plan alone. Redirect an agent that adds
"considered alternatives": _"Drop the history. Keep only what's still live."_ A
plan holds no history, tallies or lessons blocks beyond a trial's record, the
fan-out's signal tally and its lessons line, and no reviewer raises a finding on
its form, only on a review that never ran, a false or unsupported claim a later
reader acts on, or a hit of the handoff check's grep for a patched ruling
([checklist 5](./.claude/skills/adversarial-review/checklists.md#5-handoff))
([› DEV.md and AGENTS.md](#devmd-and-agentsmd)). End-state docs keep process out
entirely
([DEV.md § What goes in docs vs. plans vs. handoffs](./DEV.md#what-goes-in-docs-vs-plans-vs-handoffs)).

---

## Tools and guardrails

**Only you can fire** `/code-review ultra` (a cloud review, billed — whether a
changeset is worth it is your call) and `/btw` (a side question kept out of the
context). **You can also run** `/schedule` (cloud agents on committed state),
`/fewer-permission-prompts`, `/update-config` and `/governance-audit` (an audit
of how the governance and the harness worked since its last report, or over a
window you name — [› governance-audit](#governance-audit)), and ask the agent
for `statusline-setup`, an agent type rather than a command. `/security-review`
reviews every unpushed commit against `origin/HEAD` — set once with
`git remote set-head origin main`, which the agent may run, since it writes only
a local ref — so it adds to a session's security review only when those commits
are the session's own. `/review` and `/code-review` add findings; they never
replace a review.

**Tracked guardrails:**

- `.claude/settings.json` — permissions (its ask rules prompt you before an
  agent's file-tool edit to governance surface: approve only an edit you
  instructed in that conversation; headless and `dontAsk` runs deny it, and a
  session launched below the repository root may not be covered — not measured),
  hook registrations — among them, where registered, the context gauge's
  UserPromptSubmit entry and a SessionStart `compact` echo that tells the agent
  to re-read its plan's RESUMPTION POINT after a compaction — and
  `ENABLE_CODE_SECURITY_REVIEW=0` (the levelled security review takes the
  plugin's place). Whether a settings change binds at session start or
  hot-reloads has varied: probe it, or restart at the next clean boundary.
- `.claude/hooks/` — the governance-guard denies bad command shapes (unscoped
  commits and `commit -i`, autofix, stash, index sweeps, hook bypasses,
  `git merge --no-commit`, `git worktree remove` of anything but one
  `.worktrees/<name>`, or with force given twice, a `git commit` on this
  repository's `main` (`main-commit`), a pathspec commit no opener precedes
  (`commit-opener`), and a shell write onto a file under `src/`
  (`src-shell-write`) — `main-commit` and `src-shell-write` reading the
  payload's `cwd`, `main-commit` the repository's HEAD too); the
  governance-advisory relays the checker's findings after an edit. It binds only
  a session rooted at this repository. After any hook edit:
  `npm run test:hooks`.
- `.husky/` — pre-commit and pre-merge-commit refuse a commit recording a file
  prettier would reformat or cannot parse; no hook checks the commit message or
  re-runs the security trigger, your rule (S4b-R335, under [› commit](#commit)).
  Every linked worktree reads `core.hooksPath` (the relative `.husky/_`) from
  the main checkout's `.git/config`, so a hook runs in an agent worktree only
  where `.husky/_` exists there: `worktree:make` copies it into each worktree it
  makes; an older worktree gets it copied by hand
  (`mkdir <wt>/.husky/_ && cp -p .husky/_/* .husky/_/.gitignore <wt>/.husky/_/`
  from the shared tree).

**Agent worktrees:** agents make and remove their own under
[AGENTS.md § Git Policy](./AGENTS.md#git-policy) (`npm run worktree:make`,
`npm run worktree:remove`), and abandon their own, unmerged or dirty, with
`git worktree unlock .worktrees/<own>` where make locked it,
`git worktree remove [--force] .worktrees/<own>` and `git branch -D`, the tip
reported first. Make locks each agent worktree it makes (the make lock), so git
refuses a single `--force` on it; the remove command lifts that lock, and only
that one, before its removal [measured 2026-11-13, a scratch repository]. The
lock stops a stray `--force`, not an agent that unlocks the wrong worktree
first; worktrees made before make locked them carry none. "Own" is policy only:
no hook tells a session's file, worktree or branch from a peer's, and the
user-global hooks pass `git rm` without force or a whole-tree pathspec,
`git branch -D` and `git worktree remove --force .worktrees/<name>` in every
project [measured 2026-11-13, piped through both global hooks and the guard].
The merged-and-clean rule, through the remove command, is policy only too, the
guard passing a bare `git worktree remove .worktrees/<name>`. The `ask` rules
reach an agent worktree's governance files through their `.worktrees/*/` forms,
so an agent's edit there asks you as at the root; the governance-advisory's
checker findings do not reach `.worktrees/`
([scripts/README.md § Agent worktrees](./scripts/README.md#agent-worktrees)).
One guardrail gap: two forms are denied by policy only, the hooks passing them
[measured 2026-11-09, piped through both global hooks and the guard]:
`git branch -d -r` and `git symbolic-ref HEAD <ref>` — no guard row expresses
either without denying a read (`git branch -r`, `git symbolic-ref HEAD`), and a
rule of their own would be new machinery
([.claude/hooks/DOCS.md § Out of scope](./.claude/hooks/DOCS.md#out-of-scope)).
A merge into the base whose pre-merge-commit hook refuses is aborted in the same
invocation unless a path outside the branch's is staged, which leaves the merge
unfinished for you, every pathspec commit in the shared tree refused (exit 128)
[measured 2026-11-07, a scratch repository] until you finish or abort it; a
change a peer stages into the shared tree during that hook's run to one of the
branch's own paths is lost with the abort — yours to weigh. Removing the shared
tree itself with `git worktree remove` deletes every agent worktree nested in
it, with its uncommitted work: run `node scripts/repo-facts.mjs` in that tree
first — run from another checkout, it lists none.

**Standing accepted risks** (yours, re-decide any time):
`~/.claude/settings.json` still auto-approves `git push`/`rebase`/`pull`, held
back only by a fail-open hook; `.vscode/settings.json` keeps
`source.fixAll.eslint` on every human save; an agent may revert its own
uncommitted edits, so a peer's hunks in the same file can go with them; the
bounds on "its own" — this session's edit-tool calls, text it still holds, hunk
by hunk — stand as written (S4b-R530, under
[› DEV.md and AGENTS.md](#devmd-and-agentsmd)). A script of an agent's own may
change code under `src/` unseen by the guard, on the scope and four conditions
of the guard's item 12 (GU-R19, under
[› adversarial-review](#adversarial-review)).

---

## What NOT to delegate to the agent

- **Architectural decisions across modules** — ask for the implications of A vs
  B, then decide.
- **The types at your gate** — they define the DAG the agent fans out over;
  approve them deliberately, not as "just types". A parent stands in at that
  gate unless you switch it off: say "delegation off" for work whose types you
  want to read yourself.
- **Pushing and history** — the agent commits each increment, announced with its
  SHA, so you can audit and revert; it never pushes, and its own merges are
  `--no-ff` merge commits. Your own merge of this branch takes a merge commit or
  a fast-forward: a squash or a rebase loses the SHAs these documents point at,
  `01357198` among them.
- **Pruning plan clutter and curating memory files** — the agent's bias is to
  keep "for context"; memories about paths and names decay.
- **What a billed run is worth.**

---

## Field protocols

- **Your own reroll threshold:** if your third interactive attempt at the same
  fix fails, `/clear` and restart; more context does not fix broken context.
- **Confidence conflicts:** ask for the reasoning in writing, then check one
  claim with one command.
- **Under 30 minutes on the 5-hour timer:** finish the current commit and stop;
  tell the agent when your usage window resets, if you know it — it sees only
  its own subagents' burn.
- **Watch your own model indicator** — it is the only detector of a tier change.
  A reviewer should show your `review` dial's model — step 9's, your
  `worker-review` dial's, but for a merged review or where the security trigger
  fired — opened in its `Reviewed as:` line; a validator showing the session's
  model is correct.
- **VS Code explorer empty and EPERM in Documents:** a macOS privacy revocation,
  not data loss — re-enable Documents for VS Code under Privacy & Security, then
  quit (⌘Q) and relaunch.
- **Onboarding:** this file, then `AGENTS.md`, then the `conventions` skill;
  `~/.claude/CLAUDE.md` is personal.

---

## Governance rationale

Why the rules in the skills, agent definitions and other governance documents
are the way they are, a line or two per area, and what is yours in each; each
rule binds from the document it links to. A ruling's id and label — your answer
verbatim — sit beside the rule it set, for rulings landed from `25a2cd92` on
(your rule, S4b-R336 "HUMANS.md, in git"); an older one is in git, found with
[DEV.md § Ruling provenance](./DEV.md#ruling-provenance)'s lookups. "Not yet
ruled:" marks the older readings in an area still to be put to you, ruled down
over the coming sessions as each session puts those of the areas its work
touches in its batched ask — no new one is added, since the agent asks you
instead; every reading listed in the long entries at
`git show 01357198:HUMANS.md` is still unruled too, but those an entry here
rules.

### lossless-editing

Content goes missing in a large task without anyone deciding it should, and
every sentence of the result can still be true, so
[every drop is listed with its reason](./.claude/skills/lossless-editing/SKILL.md#large-task-discipline)
and a rewrite is, in your words,
["pivoted, not summarized! if anything, they should be more human-approachable than before your rewrite"](./.claude/skills/lossless-editing/SKILL.md#pivot-not-summary);
a drop may rest on the wording having no value to "a lean agent getting a narrow
job done", never on "cleaner". The checks behind the list — the floors and the
word-diff — are run and their output handed to the reviewer, never written up in
the plan, since "git history can implicitly log what was done": S4b-R553 "ok".
[Its scope](./.claude/skills/lossless-editing/SKILL.md#scope) is moves, splits,
renames and re-drafted sections alone, and an ordinary docs edit keeps the
document current and true under one checklist-6 review, because agents reached
for the skill on small edits: SCM-R30 "lossless-editing is way overkill here.
how can we scope that skill? define it's use case so agents don't reach for it
so smally? and if the current governance calls for it here we should get rid of
that", by narrower scopes, not a new dial: SCM-R32 "I think we can address these
without adding knobs?". Sourced-claim tags with it narrow to plans, handoffs and
review reports ([DEV.md § Sourced claims](./DEV.md#sourced-claims)). A paragraph
may become a list where every sentence survives and the items are parallel,
since structure keeps a long condition readable: GU-R14 "All as recommended
(Recommended)" (its reading 12). Yours: ask for the drop list, the task
inventory, and whether a move's old mentions were re-pointed.

### adversarial-review

A review's authority is its independence, so every review is a fresh `reviewer`
on your `review` dial's model, after the deterministic checks, with one fix
round — fresh reviewers caught IMPORTANT findings the author's own run missed,
and most defects found after a first round were put there by fixes (the trial's
figures, tagged with their sources, at `git show 01357198:HUMANS.md`)
([the skill](./.claude/skills/adversarial-review/SKILL.md)). Step 9's reviewer
runs on your `worker-review` dial's model instead. The security review is `off`
by default, your rule, since automated reviews were "burning a lot of
tokens+time for little benefit", while the per-commit trigger runs on every
commit; a commit before `9487853f` keeps its body's security lines as its
record, read by hand: S4b-R339 "Old bodies stay the record (Recommended)". A
commit whose older settings line carries a `ceremony:` key is read before a push
at its level, `off` where its body records none, like any other: S4b-R572 "Read
as off (Recommended)".
[Checklist 6](./.claude/skills/adversarial-review/checklists.md#6-docs-and-governance)
holds [the map](#the-workflow-as-a-map) true, so a docs or governance commit
that changes a step fixes the map with it — a map nobody checks drifts: S4b-R330
"HUMANS.md chart, S10g (Recommended)" and S4b-R359 "Spine of the rewrite
(Recommended)". The sweep's HUMANS.md item and the author's readings follow
S4b-R499 "Ask in the batch, no lists (Recommended)". Checklist 6's rule
amendment alone in its commit gives way where the plan you approved groups
several rulings from one ask batch: S4b-R507 "Plan approval ruled it
(Recommended)". The override phrase names a checklist or the full review:
S4b-R549 "All as recommended (Recommended)". No trial log of rounds and escaped
defects is kept: the review lines with their rounds, in the session plan's
ledger, the orchestrator's ledger of routed points and the SHA list are the
record, since "git history can implicitly log what was done": S4b-R553 "ok". No
finding is raised on a plan's or a ledger's form — a tag's or a line's form,
review prose — but for checklist 5's grep for a patched ruling — only on a
review that never ran or a false or unsupported claim a later reader acts on, in
a RESUMPTION POINT, a handoff or a review report
([checklist 8](./.claude/skills/adversarial-review/checklists.md#8-the-full-review)),
since no record-form finding changed code, a check or a fact a later reader
meets: audit-2026-11-16 #9 "Both (Recommended)", then "Both stands"; GR-R11
"Both readings (Recommended)". A point's severity sets what it owes — a BLOCKER
or IMPORTANT point re-verified by its reviewer where the next sentence's rule
owes it, a MINOR one logged in the plan or fixed with no re-verify, never
re-reviewed — so a re-verify spends its tokens where a point can block
([§ Resolution Rules](./.claude/skills/adversarial-review/SKILL.md#resolution-rules)):
SCM-R31 "ok". A path-B change of 50 source lines or fewer — tests and docs not
counted — gets one merged review at the worker's step 9 in place of its delta's
and step 9's. Nothing is merged where your step-6 gate fires, and every check
and the full review still run, since a fix that small does not repay separate
reviews beside its full review
([§ Review nodes](./.claude/skills/adversarial-review/SKILL.md#review-nodes)).
The merge: audit-2026-11-16 #7 "[No preference]", then "Merge for small fixes".
The delta's own review where gated: GR-R9 "Keep delta review if gated
(Recommended)". Every check still run: GR-R10 "I'm ok with a line limit. would
this still call for full static & dynamic gates though?", then "Keep all checks
(Recommended)". A base that moves again before the merge is re-reviewed only
where its new range and the branch share a path, reading what the first pass
reads over that range, since git's moved-base check is the lock and
`check:merge` re-runs over the merged tree; the risk you accept is a peer's
change, with no common path, to a type or contract the branch uses that
type-checks and passes the unit run but changes its meaning
([§ The full review](./.claude/skills/adversarial-review/SKILL.md#the-full-review)):
SCM-R39 "great! write a prompt for the main session to start trialing these
ASAP, even if it means rewriting governance", GV-R4 "First-pass shape
(Recommended)", kept as a standing rule: audit-2026-11-16 #4 "Keep, drop 'on
trial' (Recommended)".
[A CONSIDER is a real consider](./.claude/skills/adversarial-review/SKILL.md#resolution-rules):
the reviewer proposes each fix, the author applies it or declines it in a line —
a false claim or a runtime defect always fixed — and of the fixes applied as
written only a BLOCKER or IMPORTANT one that changed code or a test is
re-verified, by the same reviewer resumed, or by you where it cannot be, so a
CONSIDER no longer costs a second review: SCM-R37 "Reviewer proposes", GC-R1
"Code or test line (Recommended)", GC-R2 "Same as CONSIDER (Recommended)" for a
PAUSE you patch, GC-R3 "To the human (Recommended)" and GC-R4 "Raising line +
suffix (Recommended)" for a fix-only commit's line. An instruction counts as
applied as written only inside the lines it quotes, a governance fix-only commit
is still re-verified at `diff` or `trace`, and an unresumable security re-verify
goes to you too: GC-R5, GC-R6 and GC-R7 "Keep as written (Recommended)". A
review is split only where one reviewer could not read the node whole, and is
then followed by one whole read before the commit, since each group's reviewer
finishes before the other groups' fixes land and reads none of their files; your
gate after a Phase 0 that covers several nodes' documents is preceded by one,
unless one reviewer has read them all as they stand, since each node's review
reads its own delta; the whole read runs checklist 6, a range-split full
review's checklist 8; a fix that restores or removes a rule is searched for
across the node; invariant 9 points here
([§ Review nodes](./.claude/skills/adversarial-review/SKILL.md#review-nodes),
[§ Resolution Rules](./.claude/skills/adversarial-review/SKILL.md#resolution-rules)):
WR-R1 "That should be in fkn governance. The number of times you shits do
patchwork reviews after I remind you not to", WR-R3 "Also before multi-node
gates", WR-R4 "Checklist 6 only (Recommended)", WR-R6 "All as written
(Recommended)", and WR-R7, a plan approval, for the gate's wording. Checklist 6
asks whether a human reads the result in one pass, since long prose was the
largest repeated read: GU-R1 "Rule + lint + checklist (Recommended)". Checklist
1 asks it of a new README too, since no other review reads one for it: GU-R20
"Checklist 1 item (Recommended)". Those two items are where a review raises the
claim first or a second term, not as a wording MINOR: GU-R22 "Checklist 6 item
raises them (Recommended)". A reviewer raises a MINOR only where it changes a
meaning, in code too, since at least 240 MINORs in five days changed no outcome:
GU-R9 "c1 meaning-only MINORs", GU-R14 "All as recommended (Recommended)" (its
reading 13). The author's key-term search covers every tracked file, since four
fixes were stale text outside the old scope. A fix lands by the edit tool and is
seen in `git diff`, since a `sed -i` once failed silently. Each review point
gets its own ledger line, since "points applied" lines could not be audited:
GU-R7 "a1 whole-repo term search", "a2 edit tool + diff check", "a3 one line per
review point". Under `src/`, a mechanical change to code across five or more
files may instead be made by a script that asserts each file's counts, reads
each file whole, prints what it changed and decodes no escape. A script
asserting its counts is as safe as the edit tool there, at a fraction of the
tokens. Your words, relayed: "Yes, send to node B"; then "Yes, in node B
(Recommended)", "Rule only, hook unchanged (Recommended)", "Code only
(Recommended)", "Five or more files (Recommended)", "Add it (Recommended)"
(GU-R19). A delta touching a README, DOCS or twin gets a cold read before its
review, since cold readers caught contradictions the node reviews missed: GU-R8
"b1 cold read first", its scope GU-R14 (its reading 6). Yours: a PAUSE; the
`review`, `worker-review`, `security` and `batch-review` dials; asking whether a
review was read whole or split. The rest stands as written — the trigger's lists
of paths, keys, sinks and sources, and the gaps it leaves; the fix-round and
fix-only boundaries; the review line's and the `signal:` line's forms; the
sweep's other items beyond the five ruled; a split review's merge order:
S4b-R517 "Rule all as written (Recommended)".

### reviewer

[`reviewer.md`](./.claude/agents/reviewer.md) carries no model pin
(`grep -n '^model:' .claude/agents/*.md` lists only `tdd-worker.md`), so a
judgment-heavy review runs at the tier you pick, and writes only under the
sandbox root its prompt names, because reviewers told only "read-only" still
wrote. At step 9 it may apply a named wrong version from a worker's `red-first:`
line to a copy under that root: RRG-R2 "Worker sandbox (Recommended)". A
checklist-4 review reads every twin the `twin-doc` value names, for twin-doc
conformance, since a worker reads only the twin section its JSDoc cites: GR-R16
"ok to 1-10" (its reading 5). A reviewer reads each touched module document,
governance document and type file whole, since a ruling changes a model also
stated in tables, diagrams and sentences the diff never touches: WR-R5 "Whole,
every document (Recommended)". A matching review for a wave batch was wanted:
S4b-R477 "(c) a matching pattern for reviewing batched one-shots is wanted",
made a dial of its own by S4b-R478 "Two dials (Recommended)"; the wave-batch
review stands as
[`adversarial-review` § Review nodes](./.claude/skills/adversarial-review/SKILL.md#review-nodes)
gives it, reading the functions awaiting review when it spawns, a later one its
own fresh reviewer: S4b-R497 "As written; review those waiting (Recommended)"
and S4b-R502 "Both as written (Recommended)". Yours: batching several small docs
or config commits under one reviewer is yours to name, and `batch-review` is
your dial. The docs-commit batch's grain and the session's model read as the
agent last knows it stand as written (S4b-R537, under
[› DEV.md and AGENTS.md](#devmd-and-agentsmd)).

### tdd-worker

[`tdd-worker.md`](./.claude/agents/tdd-worker.md) pins `model: sonnet`, the
default of your `worker` dial, which sets every worker's model as `review` sets
the reviewers' and `plan` the Plan agent's and checkers' (GR-R15 "with the
option to have opus reviewers for cost/usage"); the pin is your rule: the
written suite, the coverage gate, Stryker and a review on your dial's model all
stand between a worker and its commit, so a weaker worker shows up as more
rerolls — a cost, not a defect. That review runs on your `worker-review` dial's
model, your `review` value unless you set it. At `batch: wave` one worker serves
a whole wave batch
([`one-shot` § The wave batch](./.claude/skills/one-shot/SKILL.md#the-wave-batch)).
Yours: after a change to its definition, ask for a probe from a later turn. A
BLOCKED or FLAG report opens with the `Model:` line, as every report does
([`one-shot` § Reports](./.claude/skills/one-shot/SKILL.md#reports)): RRG-R5
"One commit; Model as is (Recommended)".

### commit

The dials are yours, per piece of work, because they are the choices you named —
"ddd or not … - fuzz+stryker or not (and any other types of augmented testing) -
0-context reviewers or not" — plus `security`, and only you know what a piece of
work is worth
([the settings line](./.claude/skills/commit/SKILL.md#the-settings-line)). A
commit message is its subject and its settings line, never reviewed or checked,
because tokens on a message changed nothing an agent does — your rule, S4b-R334
"no tokens on commit-message _anything_. they are written, one-shot is cheapest
and good enough, then auto-checked, and ... not even fixed if the break the
check. just append the check results to the commit message and carry the fuck
on" (its check half superseded by the next) and S4b-R335 "ok to your
recommendation. do the commit message simplification here", then "can' the dials
go in the commit message, and nothing else?". `batch` and `batch-review` trade
cold starts and briefs for correlated mistakes and a later function done with a
fuller context, so they are yours, both leaner than their default and never
suggested by the agent: S4b-R475 "New dial to integrate: `batch`, the human's,
set per piece of work", S4b-R478 "Two dials (Recommended)", S4b-R483 "Both
leaner (Recommended)", and the first commit carrying them, S4b-R493 "With both
keys (Recommended)". A line without `batch` or `batch-review` reads as
`function`, and the push-coverage reader's dial-key list lacking `batch`,
`batch-review`, `worker`, `worker-review` and `plan` stays safe while they come
after `security`
(`git grep -n 'DIAL_KEY =' -- scripts/lib/settings-line/find-settings-line.mjs`):
S4b-R498 "Rule all as written (Recommended)". `worker-review` prices step 9
apart from the review dial. A Fable Phase 0 thus keeps a Fable review while Opus
workers get Opus reviews, your other reviews unmoved. Its rulings: WRD-R1 "New
dial (Recommended)", WRD-R2 "The review dial (Recommended)" for its default,
WRD-R3 "Wave-batch step 9" for its reach, WRD-R4 "worker-review (Recommended)",
and WRD-R5 "Step 9 on review (Recommended)" where the security trigger fired. A
rule amendment
[lands alone in its commit](./.claude/skills/commit/SKILL.md#messages-and-bodies),
but rulings from one ask batch may share one where the plan you approved groups
them, your approval being the ruling: S4b-R507 "Plan approval ruled it
(Recommended)". Yours: read a commit's subject and settings line, and the
session plan for its verdicts. The rest stands as written — merging without
squashing; a dial set at its default and one left unset looking the same, as
[the settings line](./.claude/skills/commit/SKILL.md#the-settings-line)'s "an
unset one at its default" gives; the `No Stryker` reason list: S4b-R517 "Rule
all as written (Recommended)" and S4b-R526 "Commit skill's words (Recommended)".

### conventions

The [conventions](./.claude/skills/conventions/SKILL.md) help an agent write
correct code on the first attempt — complete types, predictable filenames, one
file anatomy, no task references in module docs or code ("bloat and
drift-risks"), one test file per kind of test so it is "easy to detect which
level was used". A comment left in a test from a retired convention is an
ordinary comment (your rule, S4b-R337 "Drop the guarantee" and S4b-R338 "retire
pinned? its something you grew obsessed with and I think it sucked tokens and
review spins and questions to me without actually adding much value. we're
looking for fast and good enough"). A folder's `types.ts` and the files of its
`types/` are public with its `index.*`, by type-only import, since a module
publishes its types that way
([the index door](./.claude/skills/conventions/codebase-conventions.md#folder-signals-and-the-index-door)):
SL-R340 "Widen the definition (Recommended)" and SL-R344 "R340 stands; amend
conventions (Recommended)". A folder with its own `index.*` nested in another is
entered by its own door: SL-R347 "Yes, and say so in the rule (Recommended)". A
`types/` file's plain shape bans exactly `Map`, `Set` and `Date`, and an older
`types.ts` outside `contracts/` migrates on touch, file by file
([§ 2](./.claude/skills/conventions/codebase-conventions.md#2-type-location-convention)):
SL-R348 and SL-R349, each "Confirm as written (Recommended)". A property-test
file states one claim per property and one property per `it`
([testing.md](./.claude/skills/conventions/testing.md#one-test-file-per-test-type)):
SL-R350 "Confirm as written (Recommended)". A property predicate returns a
boolean or asserts with `expect` in a block body: fast-check reads a returned
`expect` as a failure
([testing.md](./.claude/skills/conventions/testing.md#one-test-file-per-test-type)):
SL-R374 "Yes, new session". A test that reads the repository through git sits in
a `<name>.git.test.ts`, an environment split like a browser test, since
Stryker's sandbox lacks `.git`
([testing.md](./.claude/skills/conventions/testing.md#one-test-file-per-test-type)):
SL-R371 "Add the sentence (Recommended)". Yours: convention findings surface in
reviews.

### phase-0

The glossary set at Phase 0 propagates into every name written after it, so a
wrong name costs one find-and-replace there and a misread codebase later
([the skill](./.claude/skills/phase-0/SKILL.md)). An unanswered twin ask records
`twin-doc: none`, as an unset dial records its default, because its work and
record defaults are the same value, so recording it invents nothing. Its five
accepted costs: a "no" and a silence look the same, and so do an ask put and one
never put; only the settings line records the step; the old `## Epistemology`
block's **Falsified if** field went; and a twin's file left after your "no" is
adopted again at the next silent re-ask. What they ask of you: say whether you
were asked ([§ Verification rituals](#verification-rituals)), and answer the
re-ask or take the artifact out of the tree. A DOCS is owed only where data
crosses the module's files, your rule — readers in a cold-reader probe did as
well without the README and DOCS as with them (its figures at
`git show 01357198:HUMANS.md`).
[The static gate](./.claude/skills/phase-0/SKILL.md#the-static-gate) runs
`npm run typecheck:scripts` for a file under `scripts/`, the root `tsc` checking
`src/**` only (`tsconfig.json`'s `include`): S4b-R424 "ok to the static wroding
change"; markdownlint is passed only the session's own `.md` files, since it
lints any file it is given as markdown: GR-R1 "Hook runs the opener,Close the
prettier gap,Stryker timeout,markdownlint on .md only". An ambiguity the lite
path's one-shot, or a mid-build delta that fires no gate, finds waits for your
answer
([§ Asks before the Phase-0 one-shot](./.claude/skills/phase-0/SKILL.md#asks-before-the-phase-0-one-shot)).
The ruling is GR-R14 "yes, delegated approval.", to the proposal that every
question wait, after your "wait, there's a timer on questions to me?! if you ask
me something you wait for the answer". On trial, a Phase 0's plan in plan mode
is short — the scope, the path, the asks, a DAG sketch and the risks, its
workflow steps and its diagram named — since the one-shot writes the artifacts
your gate reads
([§ Paths A, B and lite](./.claude/skills/phase-0/SKILL.md#paths-a-b-and-lite)):
SCM-R36 "good idea", carried on as a trial: audit-2026-11-16 #3 "Trial into
refactor (Recommended)". The static gate runs `npm run lint:prose`, a repository
script with no dependency: GU-R1 "Rule + lint + checklist (Recommended)", GU-R11
"Repo script, no dependency (Recommended)", GU-R12
`"Warn >30, block >45 (Recommended)"`. The asks read the standing rulings first:
GU-R3 "Adopt (Recommended)", its form GU-R14 "All as recommended (Recommended)"
(its reading 7). The twin ask is the exception, re-asked at each Phase 0 as §
0.2 gives: GU-R23 "Exempt the twin ask (Recommended)". A coined term comes to
you once per campaign after research, since one ask was put six times and about
45 asks were about coined names: GU-R3. A reading that could reverse the work
comes to you before the review round, since two such rulings reversed reviewed
work at the gate: GU-R8 "b2 direction before polish". The levels contract's
README is the example of short, true prose, found by command: GU-R10 "d2 levels
README as example", GU-R14 (its reading 10). On trial, the session that wrote a
Phase 0 runs its workers after your gate, with no handoff, its RESUMPTION POINT
current at the gate
([§ Path A](./.claude/skills/phase-0/SKILL.md#path-a--a-new-module), step 7). A
handoff there costs a context-free validator and a card you have to start, and
the trial measures what it would have bought: GR-R5 "Drop step 7's handoff".
Your words, GR-R6: "that middle option requires me present. go ahead and write
the update you propose (no handoff after phase 0, updated resumption points,
etc.). we'll trial it with the refactor". Yours: the one batched ask; your gate.
The rest stands as written — a data twin kept as a README section counts as
present; the data twin's format stays unpinned, the module's own call, with more
than one committed (`git ls-files | grep data-model.md`); a twin value is
admitted only by twins.md's stated criterion; how curriculum work reaches the
twin ask stays an open seam: GR-R12 "Rule all as written (Recommended)". A
machine twin sits beside the module whose machine it models, and a package
states where its own machine twins live in its README, so governance names no
package's architecture
([twins.md § The machine twin](./.claude/skills/phase-0/twins.md#the-machine-twin)):
SL-R22 "Yes, make it generic". Its file is `machine-twin.md`, so that nothing
named "notional machine" describes a module's internals: a notional machine is
an evaluator's event vocabulary and the state it folds into, and its own
document keeps the name `notional-machine.md` and is no twin: SL-R50 "Also
rename the twin's file" and SL-R51 "machine-twin.md / notional-machine.md
(Recommended)".

At `ddd: on`, the Phase-0 one-shot writes each function's exact rules, opt-outs
and skipped suites with the README, DOCS and types, as the lite path does
([§ Path A](./.claude/skills/phase-0/SKILL.md#path-a--a-new-module), step 2).
One context holds the whole contract and one review reads it, your reason being
"to keep everything consistent in context and do fewer spins". The rulings:
SL-R312 "Z one-shots now; gov change apart (Recommended)", OS-R2 "Retire them
fully (Recommended)". Your gate therefore reads the suites and the
`@remarks No …` opt-outs too, and changes asked there rewrite the suites with
the rest. A delta found mid-build reaches your gate where it changes the README,
DOCS or types: OS-R3 "Keep, reworded (Recommended)". One that changes only a
stub's rules or a skipped suite is reviewed, not gated: OS-R6 "No gate, reviewed
only (Recommended)". Such a delta stays in the session, with no handoff and no
new plan mode, since it is the routine way a lesson from one function reaches
another: OS-R7 "Exempt it, stay light (Recommended)".

### brainstorm

Reach proposes the larger version of a piece of work and never does it unasked:
at a Phase 0 with a learner in its path, the main session loads
[the `brainstorm` skill](./.claude/skills/brainstorm/SKILL.md) before the
batched ask and puts one offer beside the scoped version
([`phase-0` § Asks before the Phase-0 one-shot](./.claude/skills/phase-0/SKILL.md#asks-before-the-phase-0-one-shot)).
A skill rather than a fresh agent, so it anchors on the session's own reading —
the cost you accepted — and on trial: the offers you take are counted over the
next 3–5 Phase 0s with a learner in their path, and none taken retires the
bullet and the skill: S4b-R461 "Bullet + brainstorm skill" and "Trial, after
unit 3 (Recommended)"; its wording, S4b-R484 "As drafted (Recommended)". The
trial counts from the batched ask's records and your own read, with no ledger
line of its own: S4b-R489 "Drop it (Recommended)". The other courses under
`spiralearn/` (`welcome-to-programming`, `welcome-to-algorithms`,
`data-shapes-processes-relationships`, `welcome-to-frogramming`), which
[DEV.md § Software work and curriculum work](./DEV.md#software-work-and-curriculum-work)
does not name as curriculum work, stay with no learner in their path: S4b-R487
"out of reach is ok for now". An offer's answer is recorded in the session
plan's ask/answer table and its ruling row
([`phase-0` § Asks before the Phase-0 one-shot](./.claude/skills/phase-0/SKILL.md#asks-before-the-phase-0-one-shot)):
S4b-R498 "Rule all as written (Recommended)". Yours: take the offer or not. The
rest stands as written — "a learner in its path" tied to that section; its
having no row in `AGENTS.md`'s index (the `phase-0` bullet reaches it, and every
session and spawn would pay for a row); the "After a Phase 0" check that you
were offered it; the map's two labels; the offer's window closing with the
asks', when the one-shot starts; whether a taken offer that changes the path
opens the asks again: S4b-R591 "Rule all as written (Recommended)".

### common-ground

A table of asks collects your conclusions, while the principle you decide from
predicts them. So before a round of design asks the agent proposes that
principle and its own stance, and closes on a foundation you confirm
([the `common-ground` skill](./.claude/skills/common-ground/SKILL.md)). It is a
skill of its own, in your words "make this type of alignment/cognitive
empathy/argue-each-others'-case conversation a separate skill" (CG-R0). The
agent owes its own additions and disagreements, since "future agents could add
their own thoughts and perspectives as well": CG-R1 "Matches — say it back" and
CG-R2 "All seven stand". Its name leaves "alignment" to the "skip alignment
check" phrase: CG-R3 "common-ground (Recommended)". The part of a foundation
that is a module's design reaches its README, so it is kept in git: CG-R4 "Yes,
one sentence (Recommended)". Each turn keeps your AskUserQuestion form, with one
open question that points at the chat: CG-R6 "No carve-out (Recommended)". It is
held for a new module, contract or region and for a contract change of any size:
CG-R7 "New module or contract (Recommended)". It is also held when two of your
answers depart the same way: CG-R8 "Two, same round or next (Recommended)". That
trigger fires on any work, and a stance is sent only when it passes the skill's
three-part test: CG-R9 "The three-part test,Departures fire on any work". A
standing foundation is read before a batched ask, and held again on that trigger
or when you ask: CG-R10 "Hold it again (Recommended)". A session another session
started holds it with you in its own chat: CG-R11 "Directly with you
(Recommended)". It is on trial over its next 3 to 5 uses, read from the plans'
foundation rulings with no ledger line of its own. It is retired if no
foundation changed how an ask was framed and none added something you took or
declined with a reason: CG-R5 "On trial (Recommended)". It has no row in
`AGENTS.md`'s index, since every session and spawn would pay for one (CG-R2, its
seventh sentence). Yours: confirm or correct each numbered sentence, and ask for
the conversation on any work.

### one-shot

A fresh worker implements one function whole against its suite, every gap closed
by a test, and a reroll starts fresh, because a worker that guessed its way to a
wrong shape carries the guess into every fix
([the cluster](./.claude/skills/one-shot/SKILL.md#the-cluster)). Yours: a
user-visible change you mark `🔍 human`, the plan never named, or the agent
cannot name, take, see or judge waits for your confirmed observation, the rest
agent-observed and listed at your checkpoints; the tripwire; a test that cites
no Phase 0 sentence adds to your contract. At `batch: wave` one fresh worker
one-shots a wave batch, its first attempts only; a FIX stays with it and a
REROLL goes to a fresh single-function worker, since a reroll is only fresh in a
fresh context: S4b-R476 "(b) hybrid reroll — a FIX stays with the batch worker,
but any function needing a REROLL goes to a fresh single-function `tdd-worker`",
and a worker out of context hands each unfinished function off the same way:
S4b-R494 "REROLL it (Recommended)". The rest of
[§ The wave batch](./.claude/skills/one-shot/SKILL.md#the-wave-batch) stands as
written — its order, reports, commits, PAUSE, helpers, cross-calls and the
`context:` digest line — and a context hand-off does not count toward the
tripwire's five rerolls: S4b-R496 "As written; hand-off not counted
(Recommended)". Step 4 runs a function's git test file and step 8 does not count
it, since Stryker's sandbox has no `.git`
([§ What runs today](./.claude/skills/one-shot/SKILL.md#what-runs-today)):
SL-R373 "Add both sentences (Recommended)". A `BLOCKED — REVIEW` report lists
each section the brief names to read, by file and heading, as read whole, and
goes back before a reviewer spawns where it lacks one. Workers skipped sections
their brief named, and a line in the brief did not stop it
([step 9](./.claude/skills/one-shot/SKILL.md#the-cluster)): SL-R562 "Add it
(Recommended)". The list is owed only until the attempt's reviewer has spawned,
never after a fix round: OSS-R1 "First report only (Recommended)". The rest of
the cluster stands as written — a Stryker run that exits before mutating while
step 4 is green is a FLAG; the reroll's reset keeps its path guards; a
browser-only branch carries a v8 ignore pair; no step builds: GR-R12 "Rule all
as written (Recommended)". A worker's report at review carries a `red-first:`
line and a `checklist 4:` part
([step 9](./.claude/skills/one-shot/SKILL.md#the-cluster)), so a step it skipped
shows before any reviewer spawns: RRG-R1 "ok"; the checklist's part is a short
block, one line per bullet: RRG-R3 "A short block (Recommended)". A
`fails before the fix` entry pastes its run's FAIL and assertion lines in the
bundle, since the bare phrase names nothing a reviewer can check and a worker
that skipped red-first could write it for every test: RRG-R6 "Keep, record
RRG-R6". An edit made only to show a test red goes in a copy under the worker's
sandbox root, never in the session's worktree, where a peer's checks would see
it ([§ Updating tests](./.claude/skills/one-shot/SKILL.md#updating-tests)):
RRG-R2 "Worker sandbox (Recommended)".

### fanout

Everything the DAG allows runs in parallel, because serializing it wastes your
wall-clock and saves no tokens — but at `batch: wave`, where you trade that
wall-clock for tokens (unmeasured). A wave batch is up to four functions of one
wave and module, with no type edge or uncleared coupling among them and none
user-visible: S4b-R479 "Cap 4, yours to raise (Recommended)". Every sentence
names it "wave batch", since "batch" already names Batch-fix and the docs-commit
batch: S4b-R482 "Keep `batch` (Recommended)". It is on trial: the first fan-out
with four or more eligible functions in one wave runs them in two streams, per
function and one wave batch: S4b-R480 "On trial (Recommended)" and S4b-R492 "≥4,
two streams (Recommended)". A brief names exact skill sections, and of the
module only the README's and DOCS' sections the function touches, a twin section
its JSDoc cites — never a twin whole, which the orchestrator, the Phase-0
reviewer and step 9's reviewer read: GR-R7 "agreed!" — the types, the function's
own stub and its callees' stubs, with the callees' tests on request, because a
spawn pays for every word it reads
([the `fanout` skill](./.claude/skills/fanout/SKILL.md)): S4b-R365 "trim away!
whole md files, only own and imported jsdocs. access to dependency's tests upon
request", and S4b-R425 "cut it" (the whole README and DOCS read). A later
worker's brief also carries, as a record in the orchestrator's own words, the
lessons the earlier workers' reports and the orchestrator's re-runs gave — the
commands that needed care, the hook refusals met: S4b-R459 "Own commit now", its
benefit not yet measured. A wave batch is formed of functions ready together, in
the DAG's order, and its brief is the template's shared sections once and a
block per function, with no new approval: S4b-R498 "Rule all as written
(Recommended)". After a gated Phase 0 a wave goes straight to its baselines and
decomposition check, with no plan mode or Plan-agent pass, since you approved
its DAG and brief template at the gate
([§ 6](./.claude/skills/fanout/SKILL.md#6-the-orchestrators-duties-through-the-wave)):
SCM-R35 "they already have the "plan" in DDD artifacts", then "test it!", made a
standing rule: audit-2026-11-16 #2 "Adopt for good (Recommended)". Once a
member's last function is DONE, the orchestrator removes its `(planned)` marker
in a docs commit, since a worker changes no docs: GU-R21 "Add it (Recommended)".
Before step 9's review spawns, the orchestrator sends back a report short of its
`red-first:` and `checklist 4:` parts or of a `checklist 4:` result, or whose
`red-first:` line does not name exactly the tests the staged diff adds
([§ 6](./.claude/skills/fanout/SKILL.md#6-the-orchestrators-duties-through-the-wave)):
RRG-R4 "Shape + diff match (Recommended)". A presence check alone would pass a
"none added" from a worker that skipped red-first. Every brief names the
worker's sandbox root: RRG-R2 "Worker sandbox (Recommended)". Yours: the DAG and
the brief template at your gate; sensor proposals; overriding to synchronous.
The rest stands as written — "upon request" means the worker opens a callee's
test file only where its own work needs it and names it in DONE (a worker has no
channel to ask but BLOCKED, which would cost a resume each time); "imported"
means in-module callees' stubs plus the JSDoc of outside imports; every brief
carries the types; the signal tally lives in the plan's ledger; the digest is
data; the governance files are checked before each spawn; the lessons line
reaches every worker spawned after an earlier DONE in the session, from every
earlier worker's report and the re-runs, in one line, only what bears on the
function's commands, a record a FLAG guards; and lessons are not carried across
sessions (a recurring one goes to the tally's sensor proposal instead): GR-R12
"Rule all as written (Recommended)".

### handoff

A handoff is checked by a reader with none of the author's context, because the
author cannot see what lives only in its own, and the agent calls the boundary
because orchestrators slipped more per turn as their context grew (the figures
at `git show 01357198:HUMANS.md`)
([the `handoff` skill](./.claude/skills/handoff/SKILL.md)). No context size is a
reason to hand off: a session runs on through compaction, its RESUMPTION POINT
current, and resumes after a summary without checking with you, since you judged
the work's pace too slow for what the models can do: SCM-R38 "great! write a
prompt for the main session to start trialing these ASAP, even if it means
rewriting governance", kept as a standing rule: audit-2026-11-16 #1 "Keep no
bound (Recommended)"; it was trialled as a global rule change, to be reverted if
it did not help: GV-R3 "no! none of your governance edits should name specific
features, workstreams, branches, ... anything. all governance is overarching.
you will trial it by changing it globally for now. we can revert it after it not
helpful." Handoffs and plan files move forward and drop what is closed, because
a block that transports its predecessor's whole list costs every next session
its reading — S4b-R466 "handoffs and plan files can move forward and leanify
with progress". A ruling is written into the sentences it changes, in the plan
and the design documents it names, and the file re-read whole, since a note or
struck text beside the old sentences leaves the next session two versions to
read
([the `handoff` skill § 1](./.claude/skills/handoff/SKILL.md#1-update-the-plan-files-resumption-point)),
and [checklist 5](./.claude/skills/adversarial-review/checklists.md#5-handoff)
greps for the notes, each hit a must-fix: HO-R1 "a ruling that changes a plan,
or a design document the plan names, is written into the sentences it changes",
then "Keep strict grep". Continuity lives in the RESUMPTION POINT and the
campaign memory rather than in-repo ledgers, since "git history can implicitly
log what was done": S4b-R553 "ok". The swap message also carries the readings
that came after the batched ask, as asks: S4b-R499 "Ask in the batch, no lists
(Recommended)"; one you leave unanswered stays an open item of the RESUMPTION
POINT and is asked again in the next batched ask: S4b-R506 "Carry + touch-area
(Recommended)". A dial you did not set stays unset in a handoff, so a model dial
takes its default in the next session. Carrying the writing session's own model
forward hardcoded it, at a cost the next session never chose
([the `handoff` skill § 1](./.claude/skills/handoff/SKILL.md#1-update-the-plan-files-resumption-point)):
HO-R9 "Yes, add the rule". A launch prompt is one line pointing at the
RESUMPTION POINT, never a restatement of it, and the successor may be started
with the app's `start_session`, its brief standing in for a pasted block — on
the session's own model, in its worktree, started from its card or on your
words; the context-free check is one round, its MINORs recorded and nothing
re-validated
([the `handoff` skill § 4](./.claude/skills/handoff/SKILL.md#4-hand-the-swap-to-the-human--an-agent-never-hands-itself-off)):
SCM-R29 "both options?" — yes to both. A session continues through the work its
approved plan covers and hands off before its end only on a test or a named
slip, its RESUMPTION POINT is a short pointer, and its successor cites the
approved steps in a short plan with no second Plan-agent pass and adopts its
baseline at an unmoved tip, because a new author session re-reads, re-plans and
re-measures before any design work, while what holds drift back — fresh
reviewers per commit, your gates, asks settled first, the ledger — needs no new
author
([§ Handoff agency](./.claude/skills/handoff/SKILL.md#handoff-agency--the-agent-owns-the-call),
[§ 1](./.claude/skills/handoff/SKILL.md#1-update-the-plan-files-resumption-point),
[§ Cold-start handoffs](./.claude/skills/handoff/SKILL.md#cold-start-handoffs)):
HO-R2 "ok to all: memory now, skills change, successors write short plans, no
rebaseline" (its readings 1 to 4). The design-ahead test reaches only Phase-0
work the approved plan did not list: HO-R3 "Narrow it (Recommended)"; the
context-free reader opens only what the block cites, anything else a stumble:
HO-R4 "Pointer + bounded validator (Recommended)"; you approve a successor's
short plan, no parent standing in: HO-R5 "You approve (Recommended)"; a baseline
is adopted only at its recorded SHA, on a clean tree, with a whole record whose
node version and lockfile hash still match, ignored build output and flaky tests
your accepted risk: HO-R6 "SHA + clean + record (Recommended)". The record also
carries the empty status output of its run, the adoptable runs are made at the
tip the handoff leaves — so a handoff after a commit owes fresh runs there — the
block names where the plan's approval is recorded, and your approval of a short
plan is your own answer in that session, so that a successor finds a record it
can adopt and an approval it can cite: HO-R7 "Yes, apply them". Your answer may
also reach a successor relayed by its parent, quoted in your exact words, since
relaying is not standing in. An adopted record's status output must be empty,
and a handoff with no commit since its adopted record passes it on unchanged.
Checklist 5 checks the record and the approval's place: GU-R18 "accept relayed
words", "fix", "fix both", "add one bullet" (relayed), then "Add to node B
(Recommended)". A relayed answer names its parent and is logged in both plans,
so a relay can be told from a stand-in: GU-R24 "Log it in both plans
(Recommended)". The standing rulings carry into each new plan file: GU-R3 "Adopt
(Recommended)". A re-drafted plan section is checked for loss before it is
accepted, since one rewrite deleted an earlier check's record: GU-R9 "c2 loss
lens on plan rewrites". A handoff's check and message wait for the full review
and any whole read, and its block cites their lines
([the `handoff` skill](./.claude/skills/handoff/SKILL.md)): WR-R2 "Something
like that belongs in the handoff skill too, no?". Yours: the swap — `/clear` or
a fresh session, the model, or starting the successor's card; answering those
asks; approving a successor's short plan. The rest stands as written — the rule
read as reaching only what a block carries forward; a closed item named by its
ruling id, SHA or own label; a new plan file started when what it keeps of
closed work outweighs what is still open; the old file still read by the checks
that read the plans' ledgers and SHA lists; the handoff check reading the swap
message too: S4b-R517 "Rule all as written (Recommended)". A done block leaves
the plan, git and the ledger keeping what it did, and a session keeps no note of
compaction slips, the no-size-bound rule being standing: GR-R16 "ok to 1-10"
(its reading 4). A session suggests `/compact` at a gate or a commit where the
next step reads other files, and writes down the design it holds before a heavy
read
([the `handoff` skill § Context discipline](./.claude/skills/handoff/SKILL.md#context-discipline)).
It does so because an automatic compaction mid-phase drops the files read whole
and a design held only in context. One taken at a gate, after the design is
written down, loses nothing the next step needs: HO-R8 "Oui, ajoute-la".

### governance-audit

[The `governance-audit` skill](./.claude/skills/governance-audit/SKILL.md) is
your audit of how the governance and the harness actually work, run only when
you ask — in your words, "make a new skill that monitors and reports of
governance/harness so I can audit from time to time" — built in a session of its
own: S4b-R577 "Own session after S11m (Recommended)". It reads what sessions
already leave and writes a dated report under `~/.claude/plans/audits/`, nothing
logged for it: S4b-R578 "Human-invoked, markdown file"; its fixed `jq` recipes
are reviewed at checklist 6, each run as written: S4b-R588 "Checklist 6, recipes
run (Recommended)"; a run owes no plan mode, Plan-agent pass, worktree or
review: S4b-R589 "None beyond the skill (Recommended)"; the report is the run's
session plan, your answers in it: S4b-R590 "Report = run's plan (Recommended)".
It may ask you to drop or lighten a step's rule — never a dial's value, its
default included (S4b-R596 "Never any dial value (Recommended)"), a per-review
opt-out or `wave` — naming the step's measured catches beside its cost, never on
cost alone: your exemption to
[AGENTS.md § Communication](./AGENTS.md#communication), for the report only,
since the audit exists to find, in your words, "where there's too much
ceremony": S4b-R579 "Yes, as rulable asks (Recommended)";
[DEV.md § Sub-model dispatch](./DEV.md#sub-model-dispatch) points at it:
S4b-R587 "Yes, one clause (Recommended)". It judges each session's effort, owed
or chosen, against the session's goal and the next agent who reads its work, and
suggests how to adjust the governance — a drop or lightening still under the
exemption: SCM-R25 "audit should also weigh decisions, not just reactions. like,
was it worth deciding to spend hours yak shaving our wordsmithing?", SCM-R26 "so
now the agent puts some real thought into what it's auditing? it should think
about the goal of the sessino, how later agents will use/read the code, etc. and
decide if the ceremony and governance are productive or distracting, and prepare
suggestions to adjust and optimize goverenance et al". Requests past 600k are
reported as data, not as token waste, since no context size is a reason to hand
off: audit-2026-11-16 #1 "Keep no bound (Recommended)". Its answers recipe
counts a multi-select answer once, as recommended where any of its labels is,
since an array answer broke the recipe on eight sessions: GU-R5 "Fix
(Recommended)", GU-R14 "All as recommended (Recommended)" (its reading 9).
Yours: `/governance-audit`, with a window or none, and ruling its asks.

### DEV.md and AGENTS.md

- [DEV.md § Ruling provenance](./DEV.md#ruling-provenance): a governance rule's
  ruling sits beside its entry here, because a ruling in git is one `git grep`
  finds: S4b-R336 "HUMANS.md, in git". A module rule's ruling is not recorded:
  S4b-R349 "No record needed". Only an entry whose rule lands or changes from
  `25a2cd92` on carries its ruling: S4b-R350 "fine, your last recommendation",
  confirmed as S4b-R351 "A: ids for new rulings". A ruling on a piece of work is
  a row of the campaign's table or session plan: S4b-R352 "Session plan
  (Recommended)". An entry is a line or two of why per rule area, the long
  rationale left in git, the older readings still marked, because no human reads
  more: S4b-R354 "also. humans is bloated AF. no human wil lread that. let's
  deeply revise it. it should be a light reference for how to best ai-dev with
  the checks and conventions and governance in this repository.", S4b-R355
  "Light ≈300–450 lines (Recommended)", S4b-R356 "One-line why + ids
  (Recommended)" and S4b-R357 "Keep, terse (Recommended)". The agent's readings
  come to you as asks — in its plan's batched ask, or a review's in its last
  message to you — never as new marks, since a list nobody rules only grows:
  S4b-R499 "Ask in the batch, no lists (Recommended)", and at a Phase 0 they
  share one batch with its asks: S4b-R509 "One batch (Recommended)". One you
  leave unanswered stays an open item of the RESUMPTION POINT and comes back in
  the next batched ask, and a batched ask carries the older marks of each area
  its work touches, so they are ruled down as their areas are worked on:
  S4b-R506 "Carry + touch-area (Recommended)". The older marks of § Override
  grammar, › adversarial-review, › commit, › handoff and this entry were ruled
  as written: S4b-R517 "Rule all as written (Recommended)"; § What is yours's,
  S4b-R524 "Rule as written (Recommended)"; and reading out a dial's whole value
  set is a menu, S4b-R525 "It is a menu (Recommended)"; › reviewer's, S4b-R537
  "recommended.". Yours: when you rule on a governance rule, the commit that
  lands it adds your id and label here; answer the readings' asks.
- [DEV.md § Module Boundaries](./DEV.md#module-boundaries): the study-lenses
  rule has a third tier — `contracts/` imports only `contracts/`, and no
  framework — and knows the axis `evaluators/`, because a contract that names no
  language is only kept so by a check, and a language's directory is linted from
  its first file where its region is listed before it is made: SL-R66 and
  SL-R76, each a plan approval. It knows no `hl/` directory, there being none:
  where a human language's models sit is decided when a lens first needs one —
  the Lykn record's D4, landed alone by SL-R276 "Yes: one unit, separate commits
  (Recommended)". It knows a second axis, `embodiments/`, because a program's
  data flows from its text to its embodiment to the rest, so what reads a text
  sits apart from what the program means: SL-R133 "two axes. where does the
  embodiment live? notations i'd hunch.". The two axes are named for what their
  members do — `embodiments/` holds what reads a program, `evaluators/` what
  runs it — and a language has a folder on each, its modules nested in the one
  under `embodiments/`: SL-R260 "Move first, then slices (Recommended)" (the
  Lykn record's D3 and D5) and SL-R263 "All three nested (Recommended)". What a
  language's folder under `embodiments/` shares among its modules is that
  language's: SL-R285 "Accept all four", that clause opened by SL-R306 below. A
  language imports nothing under `embodiments/`, its own shared catalog
  included: SL-R285 too. The shared folder imported no language but its own,
  said so directly once languages under `evaluators/` import one another:
  SL-R295 "Stay closed; reword the reason (Recommended)". SL-R306 below reversed
  it. A language left under `languages/` imports no other language, nor another
  it, while two under `evaluators/` are held by the shelf rule alone — an
  evaluator imports any evaluator, of any language and at any depth, and never a
  shelf inside another language — because Lykn's evaluator is to import and wrap
  JavaScript's (the Lykn record's D2) and the lint goes by folder shape, not by
  module: SL-R288 "fully open. linting should be generic by architecutre/folder
  structure, not by specific modules", over the whole axis, SL-R289 "Whole
  evaluators/ axis (Recommended)", nested evaluators and private shelves,
  SL-R293 "Yes: any evaluator, any depth; lib/ private (Recommended)", in the
  lint at once, SL-R290 "Δa drops the pairs now (Recommended)"; tier 1's shelf
  zone is the only zone between two languages under `evaluators/`, its `lib/`
  sentence saying so: SL-R298 "Keep it (Recommended)". A leaf another language
  needs moves to the package's `lib/` where it knows no language, and is
  published on its language's public surface where it knows one: SL-R294 "That
  wording (Recommended)". A region's public surface is its `index.ts`, its
  `types.ts` or a file of its `types/`: SL-R340 "Widen the definition
  (Recommended)". A notation imported the language it produces, and another
  notation only along a declared edge: SL-R136 "Along a declared edge". The
  `embodiments/` axis then opened as `evaluators/` had. A notation, and what a
  language's folder there shares, imports any notation, shared folder or
  evaluator of any language by its public surface, never a sibling's shelf. A
  notation that extends another's reading takes that one's pieces: SL-R302 "like
  evaluators, and they can import pieces. for exaple lykn may import tokenizer
  and ast from js to fill out the embodiment past the generated JS". Its pieces
  are public and its `lib/` private, SL-R305 "Public pieces; lib/ private
  (Recommended)", and the axis opens whole: SL-R306 "Everything, like evaluators
  (Recommended)". Once wired, one rule holds it by folder shape,
  `eslint-rules/study-lenses-axes/`. An importer on an axis is refused what its
  axis's rule does not allow: SL-R303 "Refuse by default (Recommended)". The
  shelf rule is judged on every linted import: SL-R304 "Every linted import
  (Recommended)". Once wired, `import/no-cycle` runs on both axes: SL-R307 "Yes,
  import/no-cycle" and SL-R308 "evaluators/ and embodiments/ (Recommended)". A
  language imports no notation, a level living with its notation: SL-R137 "With
  its notation (Recommended)". The axis holds no shelf and unbuilt notations are
  listed ahead: SL-R143 "Yes to all three (Recommended)", whose third answer, on
  a lens's imports, SL-R345 narrowed. A lens imports, of the two axes, only the
  embodiment modules it reads or translates into and the notional machines it
  draws, and no evaluator: SL-R345 "Narrow DEV.md to the package's form
  (Recommended)". A language's directory is its full name — SL-R127 "Rename now
  (Recommended)", spelled as SL-R140 "As listed (Recommended)" — and a
  notation's is one per module, inside its language's folder: SL-R141 "One
  directory per module (Recommended)"; the module's id is that directory's path,
  its folders joined by `:`: SL-R266 "Path id + a learner label (Recommended)".
  Yours: until the axes rule is wired, a new notation's path, languages and
  edges are an entry you can read in `eslint.config.mjs`. After it, a new
  notation's folder is its whole record.
- [AGENTS.md § Non-Negotiable Invariants](./AGENTS.md#non-negotiable-invariants),
  invariant 6: a plan owes a data-flow diagram only for a code change crossing
  modules or layers — a hook's included — or a config change crossing them, such
  as a CI job that runs the repository's scripts, since prose has no data path
  to show: S4b-R495 "I accept the flowchart suggestion, do that" and S4b-R505
  "Both owe one; add sign (Recommended)".
- [AGENTS.md § Work routing](./AGENTS.md#work-routing): outside Phase 0 no dial
  is asked and there is no twin ask — the commit carries each dial you set, an
  unset one at its default, and the module's standing `twin-doc` — because a fix
  or a correction re-decides nothing, its commit transcribing what stands, and a
  batched ask there still carries the agent's readings and the older marks, only
  never a dial: S4b-R508 "Qualify to dials (Recommended)".
- [AGENTS.md § Communication](./AGENTS.md#communication): before you propose a
  guard, the two questions — does it use tokens, does what it guards really
  matter — because guards have cost review rounds out of proportion to what they
  caught: S4b-R421 "do guards use tokens? and does the thing they guard really
  matter?", made canon by S4b-R423 "remember those two questions and their
  spirit as you make decisions. and you can make that canon". A reviewer's point
  is not weighed so: it is resolved now under Batch-fix, made the general rule:
  S4b-R427 "batch fix wins, and make that the general rule"; at a CONSIDER its
  proposed fix is applied or declined: SCM-R37 "Reviewer proposes".
- [DEV.md § 2. Making Changes](./DEV.md#2-making-changes),
  [§ Phase 1: TDD Implementation](./DEV.md#phase-1-tdd-implementation) and
  [§ Phase 2: Pre-Merge Review](./DEV.md#phase-2-pre-merge-review): their
  quality checks run `npm run typecheck:scripts` for a file under `scripts/`, as
  the static gate does, since the root `tsc` checks `src/**` only
  (`tsconfig.json`'s `include`): S4b-R428 "Fix in S10r (Recommended)", with
  Phase 2's line by S4b-R434 "R428 reaches :1334 (Recommended)".
- [the `one-shot` skill § Reports](./.claude/skills/one-shot/SKILL.md#reports),
  with `fanout` § 5–6,
  [`phase-0` § Path A](./.claude/skills/phase-0/SKILL.md#path-a--a-new-module)
  and
  [DEV.md § Sandbox Checkpoints](./DEV.md#sandbox-checkpoints--user-observable-features):
  the agent observes and records a user-visible change, and lists it at your
  checkpoints. It puts the change to you first only where you mark it
  `🔍 human`, the plan never named it, or the agent cannot name, take, see or
  judge the observation. The ruling: S4b-R442 "make my change. this governance
  rewrite is to pass of as much validation to automated checks as possible,
  optimize token use, increase agent autonomy, etc. while giving humans pelnty
  of control to opt in to".
- [AGENTS.md § Communication](./AGENTS.md#communication): lean toward automated
  checks and the agent's autonomy, you opting in — one heuristic, no other rule
  changed: S4b-R443 "you can make this intent canon", "without changing
  everything else! as a canon heuristic", "because you tend to yak shave and
  nitpick too much".
- [AGENTS.md § Git Policy](./AGENTS.md#git-policy), with the `commit` skill's
  merge gate and DEV.md's translation rule: each session works in its own
  worktree on its own branch, merges it into its base behind a gate —
  `check:merge` ready and one fresh review of the merged state — and removes its
  worktree and branch after, because you should not have to merge or manage
  every agent's branch: S4b-R146 "so agents can operate autonomously without me.
  I can't be merging every branch to main", S4b-R150 "all agents should work
  this way, no exception for lone agents", S4b-R274 "start from the shared tree
  and manage their own branching/worktreeing", S4b-R275 "you would be working in
  0-curricula/.worktrees/", S4b-R276 "agents remove their own worktrees",
  S4b-R151 "Agent cleans its own (Recommended)", S4b-R405 "Hook passes git
  branch -d", S4b-R278 "avoid loading CLAUDE.md toice", S4b-R285 "check + merged
  review (Recommended)", S4b-R462 "Merging session's full review (Recommended)",
  S4b-R463 "One per session (Recommended)", S4b-R464 "At once, with stops
  (Recommended)", S4b-R465 "Resolve-or-abort (Recommended)", S4b-R469 "You
  measure it (Recommended)", S4b-R470 "Reviewer subshell cd, Branch file text
  binds, Real scratch reviewer, Shared-tree merge --abort", and in a worktree
  every governance file the branch changed is named, `AGENTS.md` or not,
  S4b-R566 "Widen the trigger (Recommended)", S4b-R471 "Keep narrowed
  (Recommended)", S4b-R473 "Its own SHAs (Recommended)", and for the committed
  `.worktrees/*/` ask rules S4b-R486 "commit F5's asks as soon as they're ready"
  and S4b-R488 "The whole file (Recommended)"; the governance-surface sentence
  names the `.worktrees/*/` paths, its `.claude/**` rule wider than the root's
  four `.claude/` rules: S4b-R498 "Rule all as written (Recommended)". The
  governance-guard denies the commit, merge and worktree shapes it can tell by
  their words
  ([.claude/hooks/README.md § Roster — the governance-guard](./.claude/hooks/README.md#roster--the-governance-guard),
  `npm run test:hooks`) — `git commit -i`/`--include`, `git merge --no-commit`
  and `--no-verify`, `git worktree remove` outside `.worktrees/<name>` — so a
  slip is caught before it runs: S4b-R519 "Rider 1, the guard denials: YES,
  scoped.", S4b-R529 "Add worktree-remove row (Recommended)", narrowed by DEL-R3
  below; the `commit` skill naming the commit and merge forms beside the older
  denials and a worktree outside `.worktrees/<branch>` left yours
  ([§ What is yours](#what-is-yours)): S4b-R536 "All as recommended
  (Recommended)"; the bounds on an agent's own revert, under
  [§ Tools and guardrails](#tools-and-guardrails): S4b-R530 "All as recommended
  (Recommended)". Yours: the governance exclude line before the first session in
  a real agent worktree; the hook change that passes `git merge --continue`; the
  user-global hooks' messages that still allow `git commit --no-verify` and
  advise `git worktree remove`; your launch prompt, which can place a session on
  the shared tree to start, its worktree made before its first edit, but never
  to commit on `main` (the governance guard's `main-commit`, roster item 11;
  MGS-R2 "Own worktree, no exemption (Recommended)"); the push. The rest stands
  as written — a session that writes nothing in the repository making no
  worktree; spawns loading the shared tree's `CLAUDE.md`, `AGENTS.md`, agent
  definitions and preloaded skills, so a branch's own edit reaches them only by
  name, the named text binding (S4b-R470 above); the governance-files check run
  in both trees; the shared-tree class of commands; every repository path a tool
  reads or writes, a spawn's included, at `<wt>/<path>`; a merged worktree's
  removal through the remove command; the exclude stop removing what make made;
  `git merge-base --is-ancestor` among the read-only commands;
  `git symbolic-ref HEAD` as the read form only; both merge commits carrying
  git's message and no settings line; the merged-state review's inputs beyond
  S4b-R462's three — the `--first-parent` listing, `--remerge-diff`, `--stat`
  and the paths both ranges touch, `git show -M` of the absorbed commits
  touching them, the tips pasted as SHAs, never refs, and the ledger's lower
  bound; a mid-branch handoff naming `<wt>`, the branch, the base and make's
  base tip: S4b-R517 "Rule all as written (Recommended)". A session deletes its
  own work and manages its own worktrees, because you said so: DEL-R0 "you can
  update governance so: \* sessions can delete their own code they're working
  on \* can manage and delet their worktrees"; `git rm` without force passed by
  the user-global hook, every project: DEL-R1 "Global hook (Recommended)"; an
  untracked file under its own agent worktree through `clean-artifacts.py`:
  DEL-R2 "Inside .worktrees/ (Recommended)"; abandoning its own unmerged
  worktree and branch with `--force` and `git branch -D`, the guard and both
  user-global hooks passing them: DEL-R3 "Abandon own, with force"; the make
  lock on every worktree make makes, a single `--force` on it refused by git:
  DEL-R6 "Yes, add the lock", built on path B: DEL-R4 "ddd: on, path B
  (Recommended)"; the remove command lifting the make lock alone, any other lock
  still refused: DEL-R5 "Unlock make's own lock (Recommended)".
- [AGENTS.md § Two-Tier Autonomy](./AGENTS.md#two-tier-autonomy): a reading or
  ambiguity of the agent's own put to you waits for your answer, the session
  going on with the work that does not depend on it: GR-R14 "yes, delegated
  approval.", to the proposal that every question wait, after your "wait,
  there's a timer on questions to me?! if you ask me something you wait for the
  answer". Every gate, FLAG, PAUSE, check-in, confirmation and escalation stays
  yours with no default, but for the three a parent stands in at (below): GV-R1
  "All of those (Recommended)". The work that does not depend on an ask goes on
  before it: GV-R2 "Non-blocking + timer (Recommended)", its timer gone by
  GR-R14. A main session then puts its asks with AskUserQuestion, which holds
  the turn, their context in the message before, since you chose that form each
  time it was asked: GU-R15 "Amend the clause (Recommended)". A question sent to
  the session that started it goes to you in one digest: GV-R5 "Yes, same timer
  (Recommended)", its timer gone by GR-R14. A parent stands in for you at three
  gates of the sessions it started — a plan after its Plan-agent pass, a Phase-0
  gate on PROCEED or a CONSIDER resolved, a DOCS or type edit that makes a
  contract true to its code — on unless you switch it off, each approval logged
  in both plans, everything else yours: audit-2026-11-16 #5 "what if I have to
  switch that off? and you ask me", then "On unless I switch it off"; GR-R8
  "Always on, closed list (Recommended)". A Phase-0 gate that carries a reading
  of the one-shot's left unanswered still comes to you, since your answer is
  what that gate asks: GR-R16 "ok to 1-10" (its reading 6). A session started by
  another reports to it only on MERGED, BLOCKED or a question for you, its
  progress in its own plan, since the relay cost the parent most of its context:
  audit-2026-11-16 #10 "Yes, only those (Recommended)". Yours: answering what is
  asked; "delegation off" where you want a gate back.
- [DEV.md § What goes in docs vs. plans vs. handoffs](./DEV.md#what-goes-in-docs-vs-plans-vs-handoffs),
  with
  [the `handoff` skill § 1](./.claude/skills/handoff/SKILL.md#1-update-the-plan-files-resumption-point):
  a plan holds the state of the work, not its history — git keeps what was done
  — since a record kept for its own sake costs every later reader its reading;
  the fan-out's signal tally and lessons line stay, being inputs:
  audit-2026-11-16 #9 "Both (Recommended)", then "Both stands"; GR-R11 "Both
  readings (Recommended)".
- `.planning-handoffs/RESUME.md`, by
  [DEV.md § What goes in docs vs. plans vs. handoffs](./DEV.md#what-goes-in-docs-vs-plans-vs-handoffs):
  pointers only, each entry naming its thread's file and section, edited only
  when a thread opens or closes, since a status kept in two places goes false in
  one and every merge editing one shared index conflicts: GR-R4 "Pointers only
  (Recommended)"; GR-R13 "Convert whole file now (Recommended)".
- [DEV.md § Sub-model dispatch](./DEV.md#sub-model-dispatch): a parent sets each
  session it started to `high` effort while it plans and `medium` while it
  executes, since planning wants the deeper pass and execution runs against a
  plan: GR-R16 "ok to 1-10" (its reading 1), in SCM-R20's form, "do you control
  subsession effort levels? I'd like high plan, med auto".
- [DEV.md § No task references in module docs or code](./DEV.md#no-task-references-in-module-docs-or-code):
  module docs and code hold no sourced-claim tag and no stale status, since a
  tag or a status line in a module's docs goes stale where nothing reads it
  again — `check:provenance` lists the ones its patterns find, and `check:merge`
  refuses those in a touched file; a notional machine's own
  `notional-machine.md` is bound beside the twins, being a module's document the
  check reads and no twin: SL-R61 "Ok to b1 edit"; and the lint, hook and guard
  lines here, in DEV.md and in the commit skill say what the tooling does:
  audit-2026-11-16 #8 "does the docs history/stale check mean agents will
  flag/remove these when they find them? if so, yes. they don't belong",
  "Shell-write hook", "Lint blocks merge + CI", "Docs history/stale check"; the
  opener's deny, GR-R1 "Hook runs the opener,Close the prettier gap,Stryker
  timeout,markdownlint on .md only"; written here by GR-R16 "ok to 1-10" (its
  readings 8 and 10).
- [DEV.md § Ruling provenance](./DEV.md#ruling-provenance): governance states
  each rule's current form only — no campaign, session or module-in-progress
  specifics, rule history, dated measurement or example path, git keeping the
  history — and a leaf joins or leaves `STUDY_LENSES_LIB_EXCEPTIONS` with no
  ledger row beside it
  ([DEV.md § Updating boundaries](./DEV.md#updating-boundaries)): GV-R3 above,
  GV-R6 "clear out any campaign-specific governance that slipped through in the
  past too", GV-R7 "Drop the condition".
- [DEV.md § Prose](./DEV.md#prose): module docs and governance are written to be
  read in one pass, about 30 words a sentence with the claim first. Every
  request and every reviewer re-reads long text: GU-R1 "Rule + lint + checklist
  (Recommended)", GU-R6 "what you propose (1-5). ok!". Its home is DEV.md:
  GU-R14 "All as recommended (Recommended)" (its reading 1). Length is set by
  the rule, never by an effort dial: GU-R6. A member not yet built is marked
  `(planned)`, since a README once described unbuilt parts as present: GU-R2
  "Adopt (Recommended)", its form GU-R14 (its reading 2). A member whose stub
  still throws is not built, and removing the marker from a DOCS makes it true
  to its code: GU-R25 "Add both clauses (Recommended)". A document meets the
  rule where a change touches it, never in a bulk rewrite: GU-R4 "Rewrite on
  touch (Recommended)". `AGENTS.md` is the exception: every session loads it, so
  it was brought to the rule whole, by a transport that keeps your wording —
  sentence splits, reordering, lists and tables only: GU-R10 "d1 rewrite
  AGENTS.md", "just be sure not to oversimplify and LLM enshitify AGENTS.md!
  Iv'e already carefullly reworked it".

---

## Update triggers

Update this file when an override phrase, a tool, a hook or a tracked setting
changes (after a hook change: restart sessions, run its live-fire probes and
`npm run test:hooks`), when a collaborator joins, or when a coaching pattern
recurs three sessions running. Audit at ~400 lines.

- **A workflow step changes shape** — renamed, renumbered, merged, reordered, or
  gaining or losing a gate. Re-read every place this file recites the workflow
  against the changed step:
  - [the map](#the-workflow-as-a-map) and the notes under it;
  - [§ Words used here](#words-used-here)' Phase 0, path and the cluster;
  - [§ What is yours](#what-is-yours)' gate and "Before a push";
  - [§ Override grammar](#override-grammar)' batched ask;
  - [§ Verification rituals](#verification-rituals)' "After a Phase 0", the one
    you run at the gate;
  - [§ Session sizing rules](#session-sizing-rules)' one plan's Phase 0 work per
    session;
  - [§ Model selection rules](#model-selection-rules)' design bullet.

  A step that keeps its number and changes its meaning is the dangerous case —
  nothing fails loudly.

- **A closed value set gains or loses a value** — every heading and link
  survives and `npm run check:governance` stays clean, because no check reads a
  value set; only the prose that lists the set goes wrong. Grep for its values.
- **Which tier suits which phase changes** — it is written in three places:
  [§ Model selection rules](#model-selection-rules), which owns it;
  [`handoff` § 4](./.claude/skills/handoff/SKILL.md#4-hand-the-swap-to-the-human--an-agent-never-hands-itself-off)
  item 1, which an agent executes from; and
  [DEV.md § Sub-model dispatch](./DEV.md#sub-model-dispatch), which argues from
  it. Change all three.

The checker catches a renamed heading behind a link; whether the prose under it
still says the right thing is yours.

**Where a new lesson goes:**

| Lesson is about...                       | Goes in...                                               |
| ---------------------------------------- | -------------------------------------------------------- |
| A rule for one kind of work              | Its skill, or `DEV.md` where no skill owns it — one copy |
| A rule for all work                      | `AGENTS.md`                                              |
| A this-project human discipline          | `HUMANS.md` (this file)                                  |
| A cross-project personal style           | `~/.claude/CLAUDE.md`                                    |
| A feedback pattern to fire every session | Memory file (project-scoped)                             |
