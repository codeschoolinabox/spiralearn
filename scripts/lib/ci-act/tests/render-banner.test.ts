import { describe, expect, it } from 'vitest';
import renderBanner from '../render-banner.mjs';

describe('renderBanner', () => {
	describe('one', () => {
		it('push mode names the HEAD it checks', () => {
			expect(
				renderBanner({ mode: 'push', headSha: 'abc1234', hasOrigin: true }),
			).toContain('abc1234');
		});

		it('tree mode says it is not a verdict on the push', () => {
			expect(renderBanner({ mode: 'tree' })).toContain(
				'not a verdict on the push',
			);
		});

		it('tree mode says the tree is checked as it stands', () => {
			expect(renderBanner({ mode: 'tree' })).toContain('checked as it stands');
		});
	});

	describe('many', () => {
		it('push mode names whichever HEAD it is given', () => {
			expect(
				renderBanner({ mode: 'push', headSha: 'fed9876', hasOrigin: true }),
			).toContain('fed9876');
		});
	});

	describe('boundaries', () => {
		it('tree mode names peers’ uncommitted work', () => {
			expect(renderBanner({ mode: 'tree' })).toContain('uncommitted');
		});

		it('push mode without an origin says so', () => {
			expect(
				renderBanner({ mode: 'push', headSha: 'abc1234', hasOrigin: false }),
			).toContain('no origin');
		});

		it('push mode with an origin does not say no origin', () => {
			expect(
				renderBanner({ mode: 'push', headSha: 'abc1234', hasOrigin: true }),
			).not.toContain('no origin');
		});

		it('push mode does not say not a verdict', () => {
			expect(
				renderBanner({ mode: 'push', headSha: 'abc1234', hasOrigin: true }),
			).not.toContain('not a verdict');
		});

		it('push mode is one line', () => {
			expect(
				renderBanner({ mode: 'push', headSha: 'abc1234', hasOrigin: true }),
			).not.toContain('\n');
		});

		it('tree mode is one line', () => {
			expect(renderBanner({ mode: 'tree' })).not.toContain('\n');
		});

		it('tree mode does not say no origin', () => {
			expect(renderBanner({ mode: 'tree' })).not.toContain('no origin');
		});
	});
});
