/**
 * @file The sandbox page's thin worker entry: wires the engine's bootstrap
 * to the sandbox's own worker logic. Dev infrastructure OUTSIDE the
 * library's import surface — no step-instrumentation module imports any
 * sandbox-* file, so the library's no-engine-imports rule holds by import
 * direction.
 *
 * The thread side constructs
 * `new Worker(new URL('./sandbox-worker-entry.ts', import.meta.url), { type: 'module' })`
 * as one adjacent, static expression — the URL stays a static literal, so
 * bundlers stay static; no dynamic URLs.
 *
 * Worker entries execute at module load by design: an entry IS the worker's
 * main(), not a library module. The bootstrap posts `ready` from here, which
 * is what the thread's handshake awaits.
 *
 * The engine-internal import is deliberate and scoped: a worker entry is by
 * definition the file that wires the bootstrap (human ruling 2026-07-30,
 * R-5 — carried from the run entry's own header).
 */

import bootstrap from '../../../languages/js/lib/engine/worker/bootstrap.js';

import sandboxWorkerSetup from './sandbox-worker-setup.js';

bootstrap(sandboxWorkerSetup);
