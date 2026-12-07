// Verified from https://sincerely.productions (home, about, portfolio, contact pages).
// Nothing here is invented: copy is quoted from the existing site.
export const site = {
  name: 'Sincerely Productions',
  founder: 'Gerardo',
  established: 'Est. 22',
  tagline: 'Every project is chosen with intention. Every frame is created sincerely.',
  dedication: 'All glory and credit to God for lending me this gift.',
  motto: 'Made to be felt, not just seen.',
  craft: 'Craft before commerce.',
  // Client-approved search and sharing copy.
  title: 'Sincerely Productions | Photography & Visual Storytelling',
  description:
    'Independent photography and visual storytelling across artists, fashion and travel. Every frame is created sincerely.',
  // The inquiry opens in place; without JavaScript its links lead to the contact section (socials).
  inquiryUrl: '#contact',
  // The existing site's contact page: referenced only by the concept build's disclaimer.
  existingContactUrl: 'https://www.sincerely.productions/contact',
  inquiryCopy:
    'For any inquiries, questions, information, etc. leave your information and we’ll make sure to reach back as soon as possible.',
  socials: [
    { label: 'Instagram', handle: '@sincerelyproductions', href: 'https://www.instagram.com/sincerelyproductions/' },
    { label: 'TikTok', handle: '@sincerely.productions', href: 'https://www.tiktok.com/@sincerely.productions' },
    { label: 'YouTube', handle: '@SincerelyProductions', href: 'https://www.youtube.com/@SincerelyProductions' },
  ],
  story: {
    heading: 'How it all started',
    paragraphs: [
      'Growing up I always had a passion for art, visual art. I always envisioned this creative side of me since a little boy from what I remember. Photography, videography, music videos, movie scenes, commercials, music. All of these would trigger my imagination and lead me to come up with visuals or scenes in my head based on the emotions or reactions I would get by connecting these different expressions of art into one.',
      'Later on I realized and learned that this gift was special, not because it came from me but because it was planted in me by God. My goal is to expand and flourish this gift and give glory back to The One who lent me this gift. I decided to show my art, visions, skills, and express myself through this brand that I created.',
      'At Sincerely, I don’t chase every opportunity. I choose the right ones. Every project is approached with intention, creativity, and respect for the story behind it. My goal isn’t to produce the most work. It’s to create work that’s remembered.',
    ],
    signoff: 'Sincerely, Gerardo.',
  },
} as const;
