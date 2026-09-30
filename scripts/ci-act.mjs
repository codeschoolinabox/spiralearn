#!/usr/bin/env node
/**
 * The CI dry run's thin entry (scripts/DOCS.md § CI dry run): Preflight →
 * Stage (push mode) → Run → Clean up. `--tree` selects tree mode; push mode is
 * the default. Every process, git, Docker and filesystem touch lives here or
 * in stage-head-clone; the pure functions live in lib/ci-act/.
 *
 * The entry holds the interrupt state (DEV.md § 8's low-level exception: a
 * signal handler can only reach the run through shared mutable state). An
 * interrupt in any phase ends the run with 1; act, which runs in its own
 * process group, is sent at most one SIGINT, by the entry.
 */

import { spawn, spawnSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import os from 'node:os';
import process from 'node:process';
import { setImmediate } from 'node:timers';
import { URL, fileURLToPath } from 'node:url';
import buildActArguments from './lib/ci-act/build-act-arguments.mjs';
import exitCodeFromAct from './lib/ci-act/exit-code-from-act.mjs';
import isolateGitEnvironment from './lib/ci-act/isolate-git-environment.mjs';
import judgePreflight from './lib/ci-act/judge-preflight.mjs';
import renderBanner from './lib/ci-act/render-banner.mjs';
import RUN_SETTINGS from './lib/ci-act/run-settings.mjs';
import stageHeadClone from './lib/ci-act/stage-head-clone.mjs';

/** @typedef {import('./lib/ci-act/types.mjs').Mode} Mode */
/** @typedef {import('./lib/ci-act/types.mjs').HeadClone} HeadClone */
/** @typedef {import('./lib/ci-act/types.mjs').ActOutcome} ActOutcome */
/** @typedef {import('./lib/ci-act/types.mjs').ExitCode} ExitCode */
/**
 * @typedef {object} RunState The entry's mutable state, shared with the
 *   signal handlers.
 * @property {boolean} interrupted Whether SIGINT, SIGTERM or SIGHUP has
 *   arrived.
 * @property {import('node:child_process').ChildProcess | null} act The running
 *   act process, if any.
 * @property {boolean} actSignalled Whether act has been sent its one SIGINT.
 * @property {HeadClone | null} clone The HEAD clone, once Stage has made it.
 */

await runDryRun();

async function runDryRun() {
	/** @type {Mode} */
	const mode = process.argv.includes('--tree') ? 'tree' : 'push';
	/** @type {RunState} */
	const state = {
		interrupted: false,
		act: null,
		actSignalled: false,
		clone: null,
	};
	watchInterrupts(state);

	try {
		process.exitCode = await dryRun(mode, state);
	} catch (error) {
		// Only Preflight's own git call throws here; Run catches its failures.
		await letSignalsArrive();
		report(`could not finish: ${causeOf(error)}`);
		process.exitCode = state.interrupted ? 1 : 2;
	} finally {
		// 4. Clean up: the HEAD clone goes however the run ends.
		if (state.clone !== null) {
			rmSync(state.clone.directory, { recursive: true, force: true });
		}
	}
}

/**
 * @param {Mode} mode
 * @param {RunState} state
 * @returns {Promise<ExitCode>}
 */
async function dryRun(mode, state) {
	const repositoryRoot = fileURLToPath(new URL('..', import.meta.url));

	// 1. Preflight: probes as plain data, judged purely.
	const environment = isolatedEnvironment(repositoryRoot);
	const actFound = actRuns();
	const dockerFound = dockerAnswers();
	const headBranch =
		mode === 'push' ? readHeadBranch(repositoryRoot, environment) : null;
	const preflight = judgePreflight(
		mode === 'push'
			? { mode, actFound, dockerAnswers: dockerFound, headBranch }
			: { mode, actFound, dockerAnswers: dockerFound },
	);
	if (await wasInterrupted(state)) return 1;
	if (!preflight.ok) {
		report(`${preflight.failure} — ${preflight.fix}`);
		return 2;
	}

	// 2. Stage (push mode): the HEAD clone, removed by Stage itself on failure.
	if (mode === 'push' && headBranch !== null) {
		try {
			state.clone = stageHeadClone({
				repositoryRoot,
				branch: headBranch,
				temporaryRoot: os.tmpdir(),
				environment,
			});
		} catch (error) {
			if (await wasInterrupted(state)) return 1;
			report(`the HEAD clone could not be made: ${causeOf(error)}`);
			return 2;
		}
		if (await wasInterrupted(state)) return 1;
	}

	// 3. Run: the banner, then act; its outcome maps to the exit code.
	const banner = renderBanner(
		state.clone === null
			? { mode: 'tree' }
			: {
					mode: 'push',
					headSha: state.clone.headSha,
					hasOrigin: state.clone.originUrl !== null,
				},
	);
	process.stdout.write(`${banner}\n`);
	try {
		const outcome = await runAct(
			state.clone?.directory ?? repositoryRoot,
			buildActArguments(RUN_SETTINGS, os.devNull),
			state,
		);
		if (state.interrupted) return 1;
		return exitCodeFromAct(outcome);
	} catch (error) {
		report(`act could not start: ${causeOf(error)}`);
		return 1;
	}
}

/**
 * The first SIGINT, SIGTERM or SIGHUP marks the run interrupted and, if act
 * runs, sends it its one SIGINT; later ones are ignored.
 *
 * @param {RunState} state
 */
function watchInterrupts(state) {
	function onInterrupt() {
		if (state.interrupted) return;
		state.interrupted = true;
		signalAct(state);
	}
	process.on('SIGINT', onInterrupt);
	process.on('SIGTERM', onInterrupt);
	// WHY SIGHUP too: act runs detached, so a hangup reaches only the entry,
	// whose default action would kill it before act's SIGINT and the clean-up.
	process.on('SIGHUP', onInterrupt);
}

/**
 * WHY two immediate turns: Preflight and Stage block in spawnSync, so a signal
 * that arrived meanwhile is only delivered when the event loop next polls. The
 * second immediate turn runs after the next iteration's poll phase, always; a
 * timer turn does not, since an expired timer runs before the poll
 * (scripts/DOCS.md § CI dry run › Constraints).
 *
 * @param {RunState} state
 * @returns {Promise<boolean>}
 */
async function wasInterrupted(state) {
	await letSignalsArrive();
	return state.interrupted;
}

async function letSignalsArrive() {
	await new Promise((resolve) => setImmediate(resolve));
	await new Promise((resolve) => setImmediate(resolve));
}

/**
 * @param {string} repositoryRoot
 * @returns {Record<string, string | undefined>}
 */
function isolatedEnvironment(repositoryRoot) {
	const listing = spawnSync('git', ['rev-parse', '--local-env-vars'], {
		cwd: repositoryRoot,
		encoding: 'utf8',
	});
	if (listing.status !== 0) {
		throw new Error(
			`git rev-parse --local-env-vars failed: ${listing.error?.message ?? listing.stderr.trim()}`,
		);
	}
	const localVariables = listing.stdout
		.split('\n')
		.filter((name) => name !== '');
	return isolateGitEnvironment(process.env, localVariables);
}

/**
 * @param {string} repositoryRoot
 * @param {Record<string, string | undefined>} environment
 * @returns {string | null} `null` when HEAD is detached.
 */
function readHeadBranch(repositoryRoot, environment) {
	const result = spawnSync(
		'git',
		['symbolic-ref', '--quiet', '--short', 'HEAD'],
		{
			cwd: repositoryRoot,
			env: environment,
			encoding: 'utf8',
		},
	);
	return result.status === 0 ? result.stdout.trim() : null;
}

function actRuns() {
	return spawnSync('act', ['--version'], { stdio: 'ignore' }).status === 0;
}

function dockerAnswers() {
	const result = spawnSync('docker', ['info'], {
		stdio: 'ignore',
		// WHY a timeout: Docker Desktop can hang while it starts; that is a silent daemon.
		timeout: 30_000,
	});
	return result.status === 0;
}

/**
 * act runs detached, in its own process group, so a terminal Ctrl-C reaches
 * it only through the entry, once.
 *
 * @param {string} cwd
 * @param {string[]} args
 * @param {RunState} state
 * @returns {Promise<ActOutcome>}
 */
function runAct(cwd, args, state) {
	return new Promise((resolve, reject) => {
		const act = spawn('act', args, {
			cwd,
			detached: true,
			stdio: ['ignore', 'inherit', 'inherit'],
		});
		state.act = act;
		act.on('error', (error) => {
			state.act = null;
			reject(error);
		});
		act.on('close', (status, signal) => {
			state.act = null;
			resolve({ status, signal });
		});
		if (state.interrupted) signalAct(state);
	});
}

/**
 * @param {RunState} state
 */
function signalAct(state) {
	if (state.act === null || state.actSignalled) return;
	state.actSignalled = true;
	state.act.kill('SIGINT');
}

/**
 * @param {string} message
 */
function report(message) {
	process.stderr.write(`ci-act: ${message}\n`);
}

/**
 * @param {unknown} error
 * @returns {string}
 */
function causeOf(error) {
	return error instanceof Error ? error.message : String(error);
}
