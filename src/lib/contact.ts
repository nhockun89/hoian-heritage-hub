export const CONTACT_EMAIL = 'hello@hoianheritage.vn';

export function contactMailto(subject: string, body = ''): string {
  const params = new URLSearchParams({ subject });
  if (body) params.set('body', body);
  return `mailto:${CONTACT_EMAIL}?${params.toString()}`;
}