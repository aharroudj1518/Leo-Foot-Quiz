// Web preview never loads ads. Native builds resolve ads.ts and use AppLovin MAX.
// A separate file, not a Platform.OS check inside ads.ts: the AppLovin RN package's
// native ad-view component imports react-native internals unconditionally, which
// breaks the web Metro bundle even behind a dynamic import() — the only fix is to
// keep react-native-applovin-max out of the web module graph entirely.
export type AdOutcome = 'rewarded' | 'shown' | 'no-fill' | 'not-ready' | 'unsupported' | 'failed';

export async function adsSupported(): Promise<boolean> {
  return false;
}
export async function preloadRewarded(): Promise<void> {}
export async function preloadInterstitial(): Promise<void> {}
export async function showRewarded(): Promise<AdOutcome> {
  return 'unsupported';
}
export async function showInterstitial(): Promise<AdOutcome> {
  return 'unsupported';
}
