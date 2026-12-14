// Google Play hides apps from Chromebooks without a touchscreen unless the app says touch is optional.
const { withAndroidManifest } = require('expo/config-plugins');

module.exports = (config) =>
  withAndroidManifest(config, (c) => {
    const manifest = c.modResults.manifest;
    manifest['uses-feature'] = [
      ...(manifest['uses-feature'] ?? []),
      { $: { 'android:name': 'android.hardware.touchscreen', 'android:required': 'false' } },
    ];
    return c;
  });
