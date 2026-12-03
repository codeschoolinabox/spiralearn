import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import {
	STUDY_LENSES_LIB_EXCEPTIONS,
	STUDY_LENSES_REGIONS,
	STUDY_LENSES_SHELF_EDGE_EXCEPTIONS,
} from '../../../eslint.config.mjs';
import { relativeSpecifiers } from '../../study-lenses-shelves.mjs';
import judgeImport from '../judge-import.mjs';
import toImportEdge from '../to-import-edge.mjs';

// The package's own imports, every tracked one, judged against the live
// exceptions: the only check that sees the importers ESLint ignores. The tree
// is read inside each test, so collecting a skipped suite runs no stub.
describe("the package's tree", () => {
	it.skip('reads more than 1000 imports inside the package', () => {
		expect(readPackageEdges().length).toBeGreaterThan(1000);
	});

	it.skip('refuses none of them', () => {
		expect(
			readPackageEdges()
				.filter(
					(edge) =>
						!judgeImport(edge, {
							regions: STUDY_LENSES_REGIONS,
							libExceptions: STUDY_LENSES_LIB_EXCEPTIONS,
							listedEdges: STUDY_LENSES_SHELF_EDGE_EXCEPTIONS,
						}).allowed,
				)
				.map((edge) => `${edge.importer} → ${edge.target}`),
		).toEqual([]);
	});
});

function readPackageEdges() {
	const root = path.resolve(import.meta.dirname, '..', '..', '..');
	const packageRoot = path.join(root, 'src/lib/study-lenses');
	return execFileSync('git', ['ls-files', 'src/lib/study-lenses/'], {
		cwd: root,
		encoding: 'utf8',
	})
		.split('\n')
		.filter((file) => /\.(ts|tsx|js|jsx|mjs|cjs)$/.test(file))
		.filter((file) => existsSync(path.join(root, file)))
		.flatMap((file) =>
			relativeSpecifiers(readFileSync(path.join(root, file), 'utf8')).flatMap(
				(specifier) => {
					const edge = toImportEdge(
						path.join(root, file),
						specifier,
						packageRoot,
					);
					return edge === null ? [] : [edge];
				},
			),
		);
}
