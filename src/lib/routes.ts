import type { BucketId } from '../domain/buckets';
import type { CategoryId } from '../domain/taxonomy';

export const CATEGORY_ROUTES: Readonly<Record<CategoryId, string>> = {
  heritage: '/heritage',
  food: '/food',
  nature: '/nature',
  arts: '/arts',
  activities: '/activities',
  'local-life': '/local-life',
  stays: '/stays',
};

export const BUCKET_ROUTES: Readonly<Record<BucketId, string>> = {
  explore: '/heritage',
  'eat-drink': '/food',
  experiences: '/activities',
  stays: '/stays',
  stories: '/local-life',
};

/** Route for an editorial label that has no typed id (footer, tags). */
export function routeForText(text: string): string {
  const value = text.toLowerCase();
  if (/(workshop|class|tour|experience|festival|itinerary|cooking)/.test(value)) return '/activities';
  if (/(cao lau|white rose|banh mi|coffee|food|cafe|restaurant|bar|dish|market|eat)/.test(value)) return '/food';
  if (/(stay|hotel|homestay|resort|accommodation)/.test(value)) return '/stays';
  if (/(nature|outdoor|viewpoint|beach|basket|river|eco)/.test(value)) return '/nature';
  if (/(art|craft|silk|lantern|gallery)/.test(value)) return '/arts';
  if (/(heritage|history|bridge|old town)/.test(value)) return '/heritage';
  return '/local-life';
}