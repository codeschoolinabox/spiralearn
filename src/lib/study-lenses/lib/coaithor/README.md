# coaithor

A language-blind program generator. It takes a seed snippet, a prompt and the
caller's context, has a small model on the learner's own device write a program,
and hands it back as a snippet. Where the caller gives a check, it relays the
check's findings to the model in bounded repair turns. It knows nothing of any
programming or human language: what it needs to know arrives as data.

## Where this sits

A shared leaf of the package's [`lib/`](../README.md) shelf. It runs on
[`../local-llm/`](../local-llm/README.md), whose types it imports type-only; it
calls local-llm only through the `load` its caller injects. It imports the
snippet contract's types
([`../../contracts/snippet/`](../../contracts/snippet/README.md)) and the
package's `utils/`, and nothing else in the package. Nothing imports it yet; its
first caller owns the evals that measure its output.

## The design

1. coaithor takes a snippet and the caller's context as data, renders them into
   a model prompt, and hands back what the model wrote as data. It knows nothing
   of any programming or human language. An empty seed composes a new program; a
   non-empty one is varied.
2. Judging and translating are injected, never built in. A check's findings
   reach the model as text in a bounded repair turn, never interpreted. A
   translator seam, provisional and empty today, lets non-English text pass
   through untranslated where it is absent. A seed that `translateSnippet`
   translated keeps the translator's snippet's title, or none, wherever its own
   title is not translated.
3. coaithor is a `lib/` leaf: no UI, tied to no embodiment, lens or evaluator.
   Its one entry is an async function whose effects come only through an
   injected runtime.
4. It runs locally, on local-llm. Its model runtime is a seam a later module may
   fill with the same shape; nothing remote is built.
5. Lighter until heavier is needed.

What a language level, an embodiment, a lens or an evaluator means reaches
coaithor only two ways: as a context section the model reads, or inside the
caller's check. The programming language's name is one such section.

## Ubiquitous language

- **seed** — the snippet a request starts from. Its `extension` names the
  notation wanted and its `hl` the code HL wanted back. An empty `source`
  composes; a non-empty one varies.
- **prompt** — the request's `prompt`: what the caller wants, in prose, in the
  **prompt HL** (`request.hl`, or the seed's `hl` where absent).
- **context section** — a titled piece of what the model should know, rendered
  under its title in order and never read inside.
- **model prompt** — the one string a model call receives, rendered from the
  request by [`render-prompt.ts`](./render-prompt.ts). Its instruction comes
  first, in the model prompt itself. A system role showed no consistent gain on
  the models tried, two to three runs each. local-llm's `generate` calls it its
  `prompt`.
- **reply** — what one model call returned, as local-llm separated it: `raw`,
  `code` and any think trace.
- **candidate** — the program read from a reply, as an English snippet with the
  seed's extension and the reply's title, by
  [`parse-reply.ts`](./parse-reply.ts). Not local-llm's candidate, a (model,
  runtime) step of its fallback chain.
- **check** — the caller's injected judge: a candidate in, **findings** out,
  each a text. No findings accepts the candidate.
- **attempt** — one model call that produced a reply, with its candidate, its
  raw reply and its findings. Not local-llm's **generation**, which is the model
  call alone. Nor local-llm's load attempts, one per candidate its `load` tried.
- **repair turn** — an attempt after the first: its model prompt re-states the
  whole request, then the last candidate and its findings.
- **attempt bound** — at most three model calls a request.
- **bring-up** — local-llm's `load`, whole: its pre-flight check and the
  bring-up of each candidate it tries, until a model is in memory, fetched on
  first use.
- **translator** — the two provisional injected functions: `translateText` for
  prose (the prompt, the titles) and `translateSnippet` for code. The model
  prompt is in English; the snippet leaves English only where `translateSnippet`
  translated it back, in the `hl` the translator answers.

## What it takes and returns

In: a request — the seed, the prompt, its optional `hl`, the context sections
and a local-llm selection — a runtime, and options with a signal and a progress
callback ([`types/`](./types/)).

Out, always a value ([`types/coaithor-result.ts`](./types/coaithor-result.ts)):

| result                               | carries                                                                                             |
| ------------------------------------ | --------------------------------------------------------------------------------------------------- |
| success                              | the snippet, every attempt, the resolved model id                                                   |
| a bring-up failure                   | local-llm's load cause and detail, unchanged; local-llm's own attempts are not carried; no attempts |
| `aborted`, before or during bring-up | nothing more                                                                                        |
| `attempt-bound-exhausted`            | the three attempts and their findings, the resolved model id                                        |
| `aborted`, after bring-up            | the attempts so far, the resolved model id                                                          |
| `device-lost`, `generation-failed`   | local-llm's generation cause and detail, the attempts so far, the resolved model id                 |

The returned snippet keeps the seed's `extension`. Its `hl` is the translator's
where it was translated back, and `en` otherwise: the model writes English
keywords. Its title is the model's, where the reply gave one.

A rejection is an infrastructure fault, never a refusal: a failed capability
probe, a check that throws, a translator that rejects. Each counts only before
the signal fires; after it, the request resolves `aborted`. The rules, step by
step, are in [`generate-snippet.ts`](./generate-snippet.ts).

## Owns and excludes

Owns:

- the model prompt: what a model call is asked, and in what order;
- reading a reply into a candidate and its title;
- the attempt loop: the bound, the repair turn, abort and progress.

Excludes:

- choosing and loading a model — local-llm's;
- judging a program — the caller's check;
- translating — the injected translator's;
- any remote model, backend or API;
- deciding what a failure means to a learner — the caller's;
- serializing requests whose `load` is one constructed local-llm's — the
  caller's, as local-llm's one generation at a time requires.

## Members

- [`generate-snippet.ts`](./generate-snippet.ts) — the entry: a request in, a
  result out.
- [`render-prompt.ts`](./render-prompt.ts) — the model prompt from the request
  in English, and on a repair turn the last attempt.
- [`parse-reply.ts`](./parse-reply.ts) — the source and title from a reply.
- [`types/`](./types/) — the request, the options and progress, the runtime with
  its check and translators, the attempt and the result.

## Edge cases

Stated limits, each measured or ruled rather than guessed:

- A reply with no fence, or one cut off before its closing fence, leaves its
  whole text as the source, title line and any think block included. Only a
  check catches it.
- local-llm reads the first fence after the first closed `<think>` block, so a
  draft fenced inside closed reasoning is never the source. A reply cut off
  while reasoning has no title, and its source is the first draft fenced in that
  reasoning, where one is; only a check catches it.
- An empty seed's title still rides the model prompt, on a title line of its
  own.
- `en` is matched exactly: a seed tagged `en-GB` goes to the translator.
- A model may skip the title line: Qwen2.5-Coder-1.5B did whenever a thinking
  switch was sent, which local-llm's adapter never sends it. Such a snippet has
  no title.
- Small models may answer a title request with a literal heading, `# Title`. It
  has no colon, so it is no title line.
- Qwen3.5-0.8B wrote no Scheme program within 1024 tokens; Qwen3.5-2B wrote
  well-formed replies. Where a notation is rare, the check carries the quality.
- local-llm's `load` takes no signal. An abort during bring-up settles at once,
  while the load runs on and may leave the model cached.

## Testing posture

`render-prompt.ts` and `parse-reply.ts` are pure, with example and property
suites. `generate-snippet.ts` is tested against injected doubles of local-llm's
load and model, the check and the translators. Replies pass through local-llm's
real decomposition, so the measured replies are tested verbatim. Its JSDoc opts
out of property tests: the attempt bound's cases are finite, each with an
example row. No test reaches a real model.

## Navigation

- Parent: [`../README.md`](../README.md) — the `lib/` shelf.
- [`DOCS.md`](./DOCS.md) — the architectural sketch and its data flow.
- The runtime it runs on: [`../local-llm/`](../local-llm/README.md).
- The translator it waits for: [`../translate-pl/`](../translate-pl/NOTES.md).
