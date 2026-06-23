export function getPublicSubmissionProfileAlias(profile = {}) {
  return String(profile?.preferredName || '').trim();
}

export function getSignedInPublicSubmissionName({ alias = '', email = '' } = {}) {
  return String(alias || email || 'Signed-in user').trim();
}
