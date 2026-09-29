import { describe, expect, it } from 'vitest';
import renderBanner from '../render-banner.mjs';

describe('renderBanner', () => {
	describe('one', () => {
		it.skip('push mode names the HEAD it checks', () => {
			expect(
				renderBanner({ mode: 'push', headSha: 'abc1234', hasOrigin: true }),
			).toContain('abc1234');
		});

		it.skip('tree mode says it is not a verdict on the push', () => {
			expect(renderBanner({ mode: 'tree' })).toContain(
				'not a verdict on the push',
			);
		});
	});

	describe('many', () => {
		it.skip('push mode names whichever HEAD it is given', () => {
			expect(
				renderBanner({ mode: 'push', headSha: 'fed9876', hasOrigin: true }),
			).toContain('fed9876');
		});
	});

	describe('boundaries', () => {
		it.skip('tree mode names peers’ uncommitted work', () => {
			expect(renderBanner({ mode: 'tree' })).toContain('uncommitted');
		});

		it.skip('push mode without an origin says so', () => {
			expect(
				renderBanner({ mode: 'push', headSha: 'abc1234', hasOrigin: false }),
			).toContain('no origin');
		});

		it.skip('push mode with an origin does not say no origin', () => {
			expect(
				renderBanner({ mode: 'push', headSha: 'abc1234', hasOrigin: true }),
			).not.toContain('no origin');
		});

		it.skip('push mode is not called not a verdict', () => {
			expect(
				renderBanner({ mode: 'push', headSha: 'abc1234', hasOrigin: true }),
			).not.toContain('not a verdict');
		});

		it.skip('is one line', () => {
			expect(
				renderBanner({ mode: 'push', headSha: 'abc1234', hasOrigin: true }),
			).not.toContain('\n');
		});
	});
});
