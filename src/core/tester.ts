const squash = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

/**
 * Tester codes unlock the Legends pack and unlimited stamina for family and friends.
 * `codes` is a comma-separated build-time list (EXPO_PUBLIC_TESTER_CODES). It ships inside
 * the app, so it is a convenience gate for people you trust, not security: rotate it in the next build.
 */
export function matchTesterCode(input: string, codes: string | undefined): boolean {
  const wanted = squash(input);
  return wanted.length > 0 && (codes ?? '').split(',').some((c) => squash(c) === wanted);
}
