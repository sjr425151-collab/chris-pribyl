// The guided project inquiry: the one source of truth for its choices.
// Imported by the page (src/components/Inquiry.astro) and by the backend
// (functions/api/inquiry.ts), so the two can never disagree about what is valid.
//
// Categories are the studio's own portfolio categories (Artists, Travel, Fashion).
// The artist settings quote the site: "On stage, in studio and on the street."
// No services, packages or prices are implied: the investment bands are the client's
// own budget, asked only to prepare the conversation, and can be changed here.

export const INQUIRY_CATEGORIES = [
  { id: 'artists', label: 'Artists', note: 'Performers, musicians and creatives' },
  { id: 'travel', label: 'Travel', note: 'Places, journeys and the light in them' },
  { id: 'fashion', label: 'Fashion', note: 'Looks, labels and editorials' },
  { id: 'other', label: 'Something else', note: 'Tell me what you have in mind' },
] as const;

export const ARTIST_SETTINGS = [
  { id: 'stage', label: 'On stage', note: 'A show, a set, a tour' },
  { id: 'studio', label: 'In studio', note: 'A session, a cover, a campaign' },
  { id: 'street', label: 'On the street', note: 'Out in the city, on location' },
  { id: 'mixed', label: 'A mix — or not sure yet', note: '' },
] as const;

export const TIMEFRAMES = [
  { id: 'date', label: 'A specific date', note: 'Choose it on the next line' },
  { id: 'month', label: 'Within the next month', note: '' },
  { id: 'months', label: 'In the next few months', note: '' },
  { id: 'flexible', label: 'Flexible — no date yet', note: '' },
] as const;

export const BUDGETS = [
  { id: 'under-500', label: 'Under $500', note: '' },
  { id: '500-1500', label: '$500 – $1,500', note: '' },
  { id: '1500-5000', label: '$1,500 – $5,000', note: '' },
  { id: '5000-plus', label: '$5,000 and above', note: '' },
  { id: 'discuss', label: 'I’d rather talk it through', note: 'We’ll find what fits the work' },
] as const;

export type CategoryId = (typeof INQUIRY_CATEGORIES)[number]['id'];

export const LIMITS = {
  vision: { min: 20, max: 4000 },
  location: { max: 200 },
  name: { max: 120 },
  email: { max: 254 },
  reach: { max: 120 },
} as const;

/** The answers as the page sends them and the backend validates them. */
export interface InquiryAnswers {
  category: string;
  setting?: string;
  vision: string;
  timeframe: string;
  date?: string;
  location?: string;
  budget: string;
  name: string;
  email: string;
  reach?: string;
}

export const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;

export const labelOf = (list: readonly { id: string; label: string }[], id?: string) =>
  list.find((o) => o.id === id)?.label ?? '';
