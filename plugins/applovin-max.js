// AppLovin MAX config: injects the SDK key as Android manifest meta-data and the
// iOS App Tracking Transparency usage string the SDK needs.
//
// SKAdNetworkItems are NOT added here on purpose: the identifier list rotates as
// AppLovin adds mediated networks, so a hardcoded list would go stale silently.
// Before an iOS release build, regenerate it from
// https://skadnetwork-ids.applovin.com/v1/skadnetworkids.json and add it to Info.plist
// by hand (or extend this plugin once the list is confirmed current).
const { withAndroidManifest, withInfoPlist } = require('expo/config-plugins');

const SDK_KEY = process.env.EXPO_PUBLIC_APPLOVIN_SDK_KEY ?? '';

function withApplovinAndroidManifest(config) {
  return withAndroidManifest(config, (c) => {
    const app = c.modResults.manifest.application?.[0];
    if (!app) return c;
    app['meta-data'] = [
      ...(app['meta-data'] ?? []).filter((m) => m.$['android:name'] !== 'applovin.sdk.key'),
      { $: { 'android:name': 'applovin.sdk.key', 'android:value': SDK_KEY } },
    ];
    return c;
  });
}

function withApplovinInfoPlist(config) {
  return withInfoPlist(config, (c) => {
    c.modResults.NSUserTrackingUsageDescription =
      c.modResults.NSUserTrackingUsageDescription ??
      'This identifier is used to show you more relevant ads and measure ad performance.';
    return c;
  });
}

module.exports = (config) => withApplovinInfoPlist(withApplovinAndroidManifest(config));
