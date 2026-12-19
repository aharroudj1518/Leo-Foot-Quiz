// RevenueCat: a singleTask main activity can cancel Google Play purchases. Leoqo uses no deep links.
const { withAndroidManifest } = require('expo/config-plugins');

function setPurchaseSafeLaunchMode(modResults) {
  for (const app of modResults.manifest.application ?? [])
    for (const a of app.activity ?? [])
      if (a.$['android:launchMode'] === 'singleTask') a.$['android:launchMode'] = 'singleTop';
}

module.exports = (config) =>
  withAndroidManifest(config, (c) => {
    setPurchaseSafeLaunchMode(c.modResults);
    return c;
  });
module.exports.setPurchaseSafeLaunchMode = setPurchaseSafeLaunchMode;
