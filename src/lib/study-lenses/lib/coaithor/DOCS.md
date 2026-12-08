# coaithor — Architecture

## Architectural Sketch

> Written at Phase 0, before implementation. Each function's implementation is
> held against this document — not what the code does, but what shape it takes.

## Execution phases

1. **Into English** (async, injected, optional) — the prompt, the seed and the
   seed's title, each translated where its human language is not English and a
   translator is given. Input: the request. Output: the request in English, as
   far as the translator could take it; a refused part passes through, but for
   the seed's title where the seed was translated: it is then the translator's
   snippet's, or none.
2. **Bring-up** (async, local-llm's) — the model brought into memory once per
   request. Input: the caller's selection. Output: a loaded model and its
   resolved id, or local-llm's load failure.
3. **Render the model prompt** (sync, pure) — the instruction, the context
   sections, the seed, the prompt, any repair and the output instruction, in
   that order. Input: the English request, and on a repair turn the last
   attempt. Output: one model prompt.
4. **Call the model** (async, local-llm's) — one generation. Input: the model
   prompt and the signal. Output: a reply, or a generation failure.
5. **Read the reply** (sync, pure) — the source and the title. Input: a reply.
   Output: a candidate, an English snippet with the seed's extension.
6. **Check** (async, injected, optional) — the caller judges the candidate.
   Input: the candidate and the signal. Output: findings, none to accept.
   Findings with attempts left go back to phase 3 as a repair turn.
7. **Back out of English** (async, injected, optional) — the accepted candidate
   translated into the seed's human language, then its title. Output: where the
   snippet's translation succeeds, the translator's source, in the human
   language it answers, and otherwise the English candidate, either way with the
   seed's extension; the candidate's title, in the seed's human language only
   where the title's translation succeeds too.

## Data flow

```mermaid
flowchart TD
    req[("request: seed snippet + prompt (+ prompt HL) + context sections + selection<br/>+ options: signal, progress")] -->|"into English — prompt, seed, seed title<br/>(injected, optional, async; a refusal passes through, but a translated seed's title is the translator's)"| en[("English request")]
    en -->|"bring-up — local-llm, async"| lm{"loaded?"}
    lm -->|"load failure"| refuse[("failure: local-llm's load cause, unchanged<br/>(no attempts)")]
    lm -->|"yes"| model[("loaded model + resolved id")]
    en -->|"render, pure<br/>(instruction · context · seed · prompt · output instruction)"| mprompt[("model prompt")]
    mprompt -->|"one generation on the loaded model — local-llm, async"| out{"reply?"}
    model --> out
    out -->|"generation failure"| gfail[("failure: aborted · device-lost · generation-failed<br/>(+ attempts so far)")]
    out -->|"reply"| reply[("reply: raw, code, think trace")]
    reply -->|"read source and title, pure"| cand[("candidate: English snippet")]
    cand -->|"check — injected, optional, async"| verdict{"findings?"}
    verdict -->|"findings, attempts left — render with the last attempt, pure"| mprompt
    verdict -.->|"third attempt with findings"| bound[("failure: attempt-bound-exhausted<br/>(+ three attempts)")]
    verdict -->|"none, or no check"| accepted[("accepted English snippet")]
    accepted -->|"back out of English — snippet, then title<br/>(injected, optional, async)"| ok[("success: snippet (seed's extension; the translator's HL if translated back, else English;<br/>the model's title) + attempts + resolved id")]
```

An abort settles the request as the value `aborted`: at once during bring-up,
with no attempts; otherwise once the call in flight settles, with the attempts
so far.

## Structural constraints

- **Failures are values.** Every refusal — local-llm's, the bound's, an abort —
  resolves a result. Only an infrastructure fault rejects: a failed capability
  probe, a check or a translator that rejects before the signal fires.
- **The two pure phases stay pure.** Rendering and reading take plain data and
  return plain data; every effect is in the entry, through the runtime.
- **Never interpret what is injected.** Context sections are rendered, never
  read. Findings are relayed as text, never parsed. Translator output is taken
  as given, but the extension stays the seed's, and a snippet translated back
  keeps the candidate's title, never the snippet translator's.
- **One bring-up a request.** The model is loaded once, before the first
  attempt; repairs reuse it.
- **The bound is fixed.** At most three model calls a request; a generation
  failure is never retried.
- **Return values are deep-frozen.**

## Out of scope

- Which model runs, and on which backend — local-llm's selection.
- Whether a program is good — the caller's check, and the evals of its first
  caller.
- Translation itself — the injected translator, provisional until
  `lib/translate-pl/` states its contract.
- Remote models, a backend, an API.
- Streaming the model's output: a request answers once.
- Serializing requests: local-llm's loaded model runs one generation at a time
  across all its holders. So two requests at once whose `load` is one
  constructed local-llm's are the caller's to serialize, in whatever coaithor
  runtimes.

## Related

- [`README.md`](./README.md) — the domain model and the glossary.
- [`../local-llm/DOCS.md`](../local-llm/DOCS.md) — the runtime under phases 2
  and 4.
