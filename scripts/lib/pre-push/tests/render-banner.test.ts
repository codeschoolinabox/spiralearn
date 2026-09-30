import { describe, expect, it } from 'vitest';
import renderBanner from '../render-banner.mjs';

describe('renderBanner', () => {
	describe('one', () => {
		it.skip('the dry run says the hook runs it', () => {
			expect(renderBanner({ check: 'dry-run' })).toContain('dry run');
		});

		it.skip('the fallback names the node it runs on', () => {
			expect(
				renderBanner({
					check: 'fallback',
					nodeVersion: 'v20.11.0',
					engines: '>=22.11.0',
				}),
			).toContain('v20.11.0');
		});

		it.skip('the fallback names engines beside it', () => {
			expect(
				renderBanner({
					check: 'fallback',
					nodeVersion: 'v20.11.0',
					engines: '>=22.11.0',
				}),
			).toContain('>=22.11.0');
		});
	});

	describe('boundaries', () => {
		it.skip('the fallback says it is not the dry run', () => {
			expect(
				renderBanner({
					check: 'fallback',
					nodeVersion: 'v22.11.0',
					engines: '>=22.11.0',
				}),
			).toContain('not the dry run');
		});

		it.skip('the fallback says it is not a verdict on the push', () => {
			expect(
				renderBanner({
					check: 'fallback',
					nodeVersion: 'v22.11.0',
					engines: '>=22.11.0',
				}),
			).toContain('not a verdict on the push');
		});

		it.skip('the fallback names the working tree', () => {
			expect(
				renderBanner({
					check: 'fallback',
					nodeVersion: 'v22.11.0',
					engines: '>=22.11.0',
				}),
			).toContain('working tree');
		});

		it.skip('the fallback names peers’ uncommitted work', () => {
			expect(
				renderBanner({
					check: 'fallback',
					nodeVersion: 'v22.11.0',
					engines: '>=22.11.0',
				}),
			).toContain('uncommitted');
		});

		it.skip('the dry run never says it is not the dry run', () => {
			expect(renderBanner({ check: 'dry-run' })).not.toContain(
				'not the dry run',
			);
		});

		it.skip('the dry run banner is one line', () => {
			expect(renderBanner({ check: 'dry-run' })).not.toContain('\n');
		});

		it.skip('the banner has no trailing newline', () => {
			expect(
				renderBanner({
					check: 'fallback',
					nodeVersion: 'v22.11.0',
					engines: '>=22.11.0',
				}).endsWith('\n'),
			).toBe(false);
		});
	});
});
