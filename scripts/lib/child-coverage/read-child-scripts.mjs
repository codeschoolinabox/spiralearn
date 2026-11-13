import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import selectChildScripts from './select-child-scripts.mjs';

/**
 * The Read phase's I/O (scripts/DOCS.md § Child-process coverage): the child
 * scripts of every child dump in the child-dump folder.
 *
 * - **Dumps** — the folder's entries whose name starts with `coverage-` and
 *   ends with `.json` (node names them `coverage-<pid>-<time>-<n>.json`;
 *   `coverage-.json` matches too), read in name order — JavaScript's default
 *   string order, code unit by code unit, so `coverage-10-…` comes before
 *   `coverage-2-…`; every other entry is left unread.
 * - **Each dump** — parsed as JSON, then filtered by `select-child-scripts.mjs`
 *   with `isIncluded`, one dump at a time, so only the kept child scripts are
 *   held, never every dump at once.
 * - **Output** — a frozen array: each dump's child scripts, in name order.
 * - **A missing folder** (`ENOENT`) holds no dump: a frozen empty array — a
 *   coverage run whose tests spawned no child.
 * - **Throws** — an `Error` whose message holds the dump's path, where a dump
 *   is not JSON (a dump cut short included) or is not an object holding a
 *   `result` array; and any other error reading the folder or a dump, as node
 *   raised it, its `code` kept (`ENOTDIR` for a path that is a file). The
 *   entries inside `result` are not checked: node writes them.
 *
 * @remarks No property tests: I/O glue.
 * @param {string} directory The child-dump folder.
 * @param {(path: string) => boolean} isIncluded Whether the run's include and
 *   exclude admit a file path.
 * @returns {readonly import('./types.mjs').ScriptCoverage[]}
 */
export default function readChildScripts(directory, isIncluded) {
	const dumpPaths = listDumpNames(directory).map(toDumpPath);
	return Object.freeze(dumpPaths.flatMap(readDumpScripts));

	/** @param {string} name */
	function toDumpPath(name) {
		return path.join(directory, name);
	}

	/** @param {string} dumpPath */
	function readDumpScripts(dumpPath) {
		return selectChildScripts([parseDump(dumpPath)], isIncluded);
	}
}

/**
 * @param {string} directory
 * @returns {string[]} empty for a missing folder
 */
function listDumpNames(directory) {
	try {
		return readdirSync(directory).filter(isDumpName).sort();
	} catch (error) {
		if (/** @type {NodeJS.ErrnoException} */ (error).code === 'ENOENT') {
			return [];
		}
		throw error;
	}
}

/** @param {string} name */
function isDumpName(name) {
	return name.startsWith('coverage-') && name.endsWith('.json');
}

/**
 * @param {string} dumpPath
 * @returns {import('./types.mjs').ProcessCoverage}
 */
function parseDump(dumpPath) {
	const text = readFileSync(dumpPath, 'utf8');
	const parsed = parseJson(text, dumpPath);
	if (!Array.isArray(parsed?.result)) {
		throw new Error(`${dumpPath} holds no result list`);
	}
	return /** @type {import('./types.mjs').ProcessCoverage} */ (parsed);
}

/**
 * @param {string} text
 * @param {string} dumpPath
 * @returns {{ result?: unknown } | null}
 */
function parseJson(text, dumpPath) {
	try {
		return JSON.parse(text);
	} catch (error) {
		throw new Error(`${dumpPath} is not JSON: ${String(error)}`);
	}
}
