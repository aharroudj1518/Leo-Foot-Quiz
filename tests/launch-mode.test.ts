import { describe, it, expect } from 'vitest';
import { setPurchaseSafeLaunchMode } from '../plugins/purchase-launch-mode.js';

const manifest = (mode: string) => ({
  manifest: {
    application: [
      { activity: [{ $: { 'android:name': '.MainActivity', 'android:launchMode': mode } }] },
    ],
  },
});

describe('purchase-safe launch mode', () => {
  it('turns the main activity singleTask into singleTop so Play Billing is not cancelled', () => {
    const m = manifest('singleTask');
    setPurchaseSafeLaunchMode(m);
    expect(m.manifest.application[0].activity[0].$['android:launchMode']).toBe('singleTop');
  });
  it('leaves standard and singleTop alone', () => {
    for (const mode of ['standard', 'singleTop']) {
      const m = manifest(mode);
      setPurchaseSafeLaunchMode(m);
      expect(m.manifest.application[0].activity[0].$['android:launchMode']).toBe(mode);
    }
  });
});
