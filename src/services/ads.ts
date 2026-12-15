import { Platform } from 'react-native';
import Constants from 'expo-constants';

/**
 * Outcome of a fullscreen ad attempt. Every exported function resolves one of these;
 * none of them throws, so a missing config or a dry network behaves like "no ad today"
 * instead of crashing a quiz screen.
 */
export type AdOutcome = 'rewarded' | 'shown' | 'no-fill' | 'not-ready' | 'unsupported' | 'failed';

function supported() {
  return Platform.OS !== 'web' && Constants.appOwnership !== 'expo';
}

function unitId(androidVar: string | undefined, iosVar: string | undefined) {
  const id = Platform.OS === 'ios' ? iosVar : androidVar;
  return id || null;
}

function rewardedUnit() {
  return unitId(
    process.env.EXPO_PUBLIC_ADUNIT_REWARDED_ANDROID,
    process.env.EXPO_PUBLIC_ADUNIT_REWARDED_IOS,
  );
}

function interstitialUnit() {
  return unitId(
    process.env.EXPO_PUBLIC_ADUNIT_INTERSTITIAL_ANDROID,
    process.env.EXPO_PUBLIC_ADUNIT_INTERSTITIAL_IOS,
  );
}

let initReady: Promise<boolean> | undefined;

// Consent (GDPR/UK) and the US do-not-sell signal go through AppLovin's own
// Terms-and-Privacy-Policy flow: enabling it and setting the privacy policy URL
// before initialize() makes the SDK present its own CMP when the user's region
// requires one. That must happen before initialize(), not after.
async function ensureInitialized(): Promise<boolean> {
  if (!supported()) return false;
  const sdkKey = process.env.EXPO_PUBLIC_APPLOVIN_SDK_KEY;
  const privacyPolicyUrl = process.env.EXPO_PUBLIC_PRIVACY_POLICY_URL;
  if (!sdkKey || !privacyPolicyUrl) return false;
  if (!initReady)
    initReady = (async () => {
      const { AppLovinMAX } = await import('react-native-applovin-max');
      AppLovinMAX.setTermsAndPrivacyPolicyFlowEnabled(true);
      AppLovinMAX.setPrivacyPolicyUrl(privacyPolicyUrl);
      await AppLovinMAX.initialize(sdkKey);
      return true;
    })().catch(() => {
      initReady = undefined;
      return false;
    });
  return initReady;
}

/** UI-safe check: whether to show a "watch ad" affordance at all. */
export async function adsSupported(): Promise<boolean> {
  return supported() && (await ensureInitialized());
}

export async function preloadRewarded(): Promise<void> {
  const unit = rewardedUnit();
  if (!unit || !(await ensureInitialized())) return;
  const { RewardedAd } = await import('react-native-applovin-max');
  RewardedAd.loadAd(unit);
}

export async function preloadInterstitial(): Promise<void> {
  const unit = interstitialUnit();
  if (!unit || !(await ensureInitialized())) return;
  const { InterstitialAd } = await import('react-native-applovin-max');
  InterstitialAd.loadAd(unit);
}

export async function showRewarded(): Promise<AdOutcome> {
  const unit = rewardedUnit();
  if (!unit || !(await ensureInitialized())) return 'unsupported';
  const { RewardedAd } = await import('react-native-applovin-max');
  if (!(await RewardedAd.isAdReady(unit))) {
    RewardedAd.loadAd(unit);
    return 'not-ready';
  }
  return new Promise<AdOutcome>((resolve) => {
    let settled = false;
    let rewarded = false;
    const finish = (outcome: AdOutcome) => {
      if (settled) return;
      settled = true;
      RewardedAd.removeAdReceivedRewardEventListener();
      RewardedAd.removeAdHiddenEventListener();
      RewardedAd.removeAdFailedToDisplayEventListener();
      RewardedAd.loadAd(unit); // preload the next one
      resolve(outcome);
    };
    RewardedAd.addAdReceivedRewardEventListener(() => {
      rewarded = true;
    });
    RewardedAd.addAdHiddenEventListener(() => finish(rewarded ? 'rewarded' : 'shown'));
    RewardedAd.addAdFailedToDisplayEventListener(() => finish('failed'));
    RewardedAd.showAd(unit);
  });
}

export async function showInterstitial(): Promise<AdOutcome> {
  const unit = interstitialUnit();
  if (!unit || !(await ensureInitialized())) return 'unsupported';
  const { InterstitialAd } = await import('react-native-applovin-max');
  if (!(await InterstitialAd.isAdReady(unit))) {
    InterstitialAd.loadAd(unit);
    return 'not-ready';
  }
  return new Promise<AdOutcome>((resolve) => {
    let settled = false;
    const finish = (outcome: AdOutcome) => {
      if (settled) return;
      settled = true;
      InterstitialAd.removeAdHiddenEventListener();
      InterstitialAd.removeAdFailedToDisplayEventListener();
      InterstitialAd.loadAd(unit); // preload the next one
      resolve(outcome);
    };
    InterstitialAd.addAdHiddenEventListener(() => finish('shown'));
    InterstitialAd.addAdFailedToDisplayEventListener(() => finish('failed'));
    InterstitialAd.showAd(unit);
  });
}
