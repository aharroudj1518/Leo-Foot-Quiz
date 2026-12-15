import { adsSupported, preloadRewarded, showRewarded, showInterstitial } from '../src/services/ads';
import { describe, it, expect, vi } from 'vitest';
vi.mock('react-native', () => ({ Platform: { OS: 'web' } }));
vi.mock('expo-constants', () => ({ default: { appOwnership: 'expo' } }));

describe('ads guard', () => {
  it('never claims support on web, even with keys configured', async () => {
    expect(await adsSupported()).toBe(false);
  });
  it('does not fabricate a reward when unsupported', async () => {
    expect(await showRewarded()).toBe('unsupported');
  });
  it('does not fabricate a shown interstitial when unsupported', async () => {
    expect(await showInterstitial()).toBe('unsupported');
  });
  it('preload is a silent no-op, not a throw', async () => {
    await expect(preloadRewarded()).resolves.toBeUndefined();
  });
});
