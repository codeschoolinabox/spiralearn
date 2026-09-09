# engine/testing — Architecture & Decisions

Vocabulary: [../README.md § Glossary](../README.md).

## Why config-driven reference logic

Worker logic cannot cross the worker boundary as a function — a worker's
behavior is fixed by the entry file it loads. Naively, every failure-mode test
(invalid global key, throwing setup, throwing serializer) would need its own
setup module and its own worker entry. Instead, ONE reference setup derives its
behavior from the clone-safe `workerConfig`: a directive object selects the
failure mode, the worker-global installation, or the default happy path. One
entry file serves every scenario, and the directive channel doubles as live
coverage of `workerConfig` delivery itself.

## Why the engine owns this at all

The engine's consumers (the evaluators) live in their own region. Reference
logic keeps the engine's suites self-contained: trivial worker logic that
injects `emit`/`call`/`getConfig`, a halt author that stamps `viaReference` and
recognizes one limit-throw shape (`ReferenceLimitError`), and thread logic that
drops one sentinel (`'reference:drop'`), echoes string calls, and refines
stamped limit halts. That is exactly enough surface to pin halt carriage,
refinement, drop-vs-yield, and the call channel — with no domain vocabulary
imported from anywhere.

## Why the classic tier is pre-bundled

The engine's `'script'` path needs a classic worker — only a classic worker can
call `importScripts` — but Vite dev serves worker files as ES modules and offers
no classic format in dev: `?worker` entries are always served as module workers,
and `worker.format` is consulted only at build time. A classic worker can
therefore only load a file that is already import-free.

So the classic tier bundles `test-worker-entry.ts` to an IIFE with esbuild
(`vitest.workspace.ts`'s `engine-classic-worker-bundle` plugin, at server start)
and spawns THAT, as `test-worker-entry.bundle.js` — generated and gitignored
rather than committed, so every fresh `vitest run` rebuilds it against the
worker sources it inlines. (A live watch session does not re-trigger the build —
`buildStart` fires once per dev-server lifecycle — so a mid-watch edit to those
sources runs against the bundle from server start.) Bundling rather than
hand-inlining a worker-script string is what keeps `../worker/DOCS.md` § "Why a
typed module, not an inlined script" intact: the worker layer stays one typed
module; a bundler flattens it.

The tier's factory writes `{ type: 'classic' }` on purpose, where `../README.md`
§ Public API tells consumers to keep `{ type: 'module' }`. The pairing rule's
own ground is a disjunction — a module worker, OR an artifact a bundler has
already inlined — and the pre-bundled entry satisfies the second arm by hand,
the same arm webpack satisfies in production by stripping the option and
emitting classic chunks.
