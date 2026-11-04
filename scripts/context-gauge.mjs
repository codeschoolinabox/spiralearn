#!/usr/bin/env node
/**
 * The context gauge's thin entry (scripts/DOCS.md § Context gauge): Read →
 * Measure → Render → Print. Every process and filesystem touch lives here; the
 * pure functions live in lib/context-gauge/. A UserPromptSubmit command hook
 * runs it with the payload on stdin. It fails open: every error is silence,
 * exit 0 — never 2, which would block the prompt.
 */

throw new Error('context gauge: not implemented');
