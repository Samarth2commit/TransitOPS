const previewKey = 'transitops_preview_role';
export const demoRoles = ['Fleet Manager', 'Driver', 'Safety Officer', 'Financial Analyst'];

export function previewSession(storage, enabled, role = storage.getItem(previewKey)) {
  if (!enabled || !demoRoles.includes(role)) return null;
  storage.setItem(previewKey, role);
  return { uid: 'local', displayName: 'Demo operator', role, demo: true };
}

export function clearPreview(storage) {
  storage.removeItem(previewKey);
}

export async function attemptLogin(storage, signIn) {
  clearPreview(storage);
  try {
    await signIn();
    return '';
  } catch (failure) {
    return {
      'auth/popup-closed-by-user': 'Sign-in cancelled. You can try again.',
      'auth/popup-blocked': 'Allow pop-ups for this site and try again.',
      'auth/unauthorized-domain': 'Google sign-in is unavailable on this domain. Open the published site to continue.',
      'auth/network-request-failed': 'Google could not connect. Check your connection and retry.',
      'auth/web-storage-unsupported': 'Enable browser storage or open TransitOPS in a regular browser tab.',
      'auth/operation-not-allowed': 'Enable the Google sign-in provider in Firebase.'
    }[failure.code] || 'Google sign-in failed. Check your connection and Firebase settings.';
  }
}
