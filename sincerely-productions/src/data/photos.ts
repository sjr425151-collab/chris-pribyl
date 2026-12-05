import type { ImageMetadata } from 'astro';

// All photographs are the original work of Sincerely Productions, taken from the
// existing website (sincerely.productions) for this private concept only.
// Categories mirror the site's own portfolio: Artists, Travel, Fashion.

export type Category = 'artists' | 'travel' | 'fashion';

export interface Photo {
  id: string;
  alt: string;
  category?: Category;
  /** object-position for crops, when the subject sits off-centre */
  focus?: string;
}

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/photos/*.jpg', { eager: true });

export const src = (id: string): ImageMetadata => {
  const mod = files[`../assets/photos/${id}.jpg`];
  if (!mod) throw new Error(`Missing photo: ${id}`);
  return mod.default;
};

export const categories: { id: Category; label: string }[] = [
  { id: 'artists', label: 'Artists' },
  { id: 'travel', label: 'Travel' },
  { id: 'fashion', label: 'Fashion' },
];

const list: Photo[] = [
  // — Artists
  { id: 'court-01', category: 'artists', alt: 'An artist stands alone under a single spotlight on a dark basketball court' },
  { id: 'silhouette-03', category: 'artists', alt: 'Silhouette of an artist lifting a hanging telephone receiver to their mouth against a white backdrop' },
  { id: 'portrait-green', category: 'artists', alt: 'A man in a green varsity jacket under the neon canopy of a gas station at night' },
  { id: 'live-mono', category: 'artists', alt: 'Black-and-white photograph of a performer under stage lights with a microphone raised' },
  { id: 'studio-blue-01', category: 'artists', alt: 'An artist in leopard-print trousers hunched forward on a chair against a pale blue wall' },
  { id: 'night-violet', category: 'artists', alt: 'An artist in sunglasses and chains framed by violet light and streaks of motion blur' },
  { id: 'live-02', category: 'artists', alt: 'A performer in a pink hoodie on a red-lit stage above the crowd' },
  { id: 'street-02', category: 'artists', alt: 'A man seen from behind in a tee printed with JOB 1:21, seated on a stone bench' },
  { id: 'portrait-crimson', category: 'artists', alt: 'A figure in a crimson leather jacket covering their face in darkness' },
  { id: 'silhouette-01', category: 'artists', alt: 'Silhouette of an artist with both arms raised against a white backdrop' },
  { id: 'portrait-yellow', category: 'artists', alt: 'A man in a yellow hoodie checks his watch in front of a grand historic building' },
  { id: 'live-03', category: 'artists', alt: 'Black-and-white photograph of a performer crouched low at the edge of the stage' },
  { id: 'night-violet-02', category: 'artists', alt: 'An artist in sunglasses holding a cup, bathed in violet light' },
  { id: 'court-02', category: 'artists', alt: 'An artist sits on a basketball court floor among scattered basketballs' },
  { id: 'live-01', category: 'artists', alt: 'A performer in a cream sweatsuit and beanie mid-gesture on stage' },
  { id: 'silhouette-02', category: 'artists', alt: 'An artist flashing peace signs beside hanging telephone receivers' },
  { id: 'portrait-lettered', category: 'artists', alt: 'A man in a cap and sunglasses beside a jacket embroidered with bold red lettering' },
  { id: 'street-01', category: 'artists', alt: 'A man in a white cap and graphic tee seated on concrete steps, hands pressed together' },
  { id: 'live-07', category: 'artists', alt: 'Black-and-white portrait of an artist with long locs in a puffer jacket backstage' },
  { id: 'portrait-teal', category: 'artists', alt: 'A man in a knit beanie on the phone, leaning back in teal light' },
  { id: 'silhouette-04', category: 'artists', alt: 'An artist shaking their locs in motion beside a hanging telephone receiver' },
  { id: 'live-06', category: 'artists', alt: 'A performer in a blue tracksuit raises a hand through stage smoke' },
  { id: 'portrait-mustang', category: 'artists', alt: 'A man in black strides past a violet Mustang parked before a painted mural' },
  { id: 'studio-blue-02', category: 'artists', alt: 'An artist seated on a chair, smiling and holding stacks of cash, against a pale blue wall' },
  { id: 'night-mono', category: 'artists', alt: 'Black-and-white portrait of an artist in sunglasses and chains holding a cup' },
  { id: 'live-04', category: 'artists', alt: 'A performer in a varsity jacket on stage beneath a beam of light' },
  { id: 'silhouette-05', category: 'artists', alt: 'Silhouette of an artist reaching up toward a dangling receiver, tinted blue' },
  { id: 'portrait-green-02', category: 'artists', alt: 'A man fastening a green varsity jacket under a gas station canopy at night' },
  { id: 'studio-session', category: 'artists', alt: 'Black-and-white photograph of an artist in a Spurs jersey at a mixing console, surrounded by a crowd in a dark studio' },
  { id: 'portrait-stone', category: 'artists', alt: 'A man in a cap and sunglasses standing against a textured stone wall' },
  { id: 'live-05', category: 'artists', alt: 'A performer points skyward on a darkened stage' },
  { id: 'portrait-crimson-02', category: 'artists', alt: 'A man in sunglasses and a crimson leather jacket emerging from darkness' },
  { id: 'silhouette-06', category: 'artists', alt: 'An artist with hands behind their head between two hanging telephone receivers' },
  { id: 'street-03', category: 'artists', alt: 'A man in a cream JOB 1:21 tee walking between city towers at night' },
  { id: 'studio-console', category: 'artists', alt: 'Black-and-white photograph of a man working at a recording console' },
  { id: 'portrait-teal-02', category: 'artists', alt: 'A man in a teal tee and chains seated in deep shadow' },
  // — Fashion
  { id: 'fashion-01', category: 'fashion', alt: 'Black-and-white fashion portrait of a man in sunglasses, a leather jacket and wide trousers' },
  // — Travel
  { id: 'coast-01', category: 'travel', alt: 'Cliffs of a Mediterranean coastline beneath scattered clouds' },
  { id: 'travel-statues', category: 'travel', alt: 'Classical marble busts on a shelf caught in a shaft of light' },
  { id: 'travel-village', category: 'travel', alt: 'White-washed buildings stacked on a hillside under a blue sky' },
  { id: 'travel-monument', category: 'travel', alt: 'A white marble monument and stairway rising toward a cloudy sky' },
  { id: 'travel-beach', category: 'travel', alt: 'A hillside town above a crowded beach' },
  { id: 'travel-gate', category: 'travel', alt: 'Two women in headscarves before an ornate gilded gate' },
  { id: 'travel-terrace', category: 'travel', alt: 'A seaside terrace overlooking sunlit water' },
  { id: 'travel-street', category: 'travel', alt: 'An empty street between ochre buildings in early light' },
  { id: 'travel-ruins', category: 'travel', alt: 'Ancient columns and caryatids on a rocky hilltop' },
  { id: 'travel-cabana', category: 'travel', alt: 'A woman seated beneath a white cabana by the sea' },
  { id: 'travel-garden', category: 'travel', alt: 'A garden terrace above the sea at sunset' },
  { id: 'travel-city', category: 'travel', alt: 'A sprawling city with an ancient temple among the trees' },
  { id: 'travel-minimarket', category: 'travel', alt: 'A bright red minimarket storefront overflowing with goods' },
  { id: 'travel-dusk', category: 'travel', alt: 'Pink dusk over the sea framed by foliage' },
  { id: 'dusk-horizon', category: 'travel', alt: 'A deep orange horizon fading into blue at dusk' },
  // — From the home page
  { id: 'lake-sunset', alt: 'The sun setting over calm water, a lone paddler on the horizon' },
  { id: 'cherry-tree', alt: 'Branches of a cherry tree heavy with red fruit' },
  { id: 'lighthouse', alt: 'A red lighthouse at the end of a pier under an evening sky' },
];

export const photos = new Map(list.map((p) => [p.id, p]));
export const photo = (id: string): Photo => {
  const p = photos.get(id);
  if (!p) throw new Error(`Unknown photo: ${id}`);
  return p;
};

/** Portfolio order: interleaves categories so the "All" view reads as one edit. */
export const portfolio: Photo[] = (() => {
  const by = (c: Category) => list.filter((p) => p.category === c);
  const a = by('artists');
  const t = by('travel');
  const f = by('fashion');
  const out: Photo[] = [];
  let ai = 0;
  let ti = 0;
  // roughly three artist frames to every travel frame; fashion sits early
  while (ai < a.length || ti < t.length) {
    for (let k = 0; k < 3 && ai < a.length; k++) out.push(a[ai++]);
    if (ti < t.length) out.push(t[ti++]);
    if (f.length && !out.includes(f[0]) && out.length >= 6) out.splice(6, 0, ...f);
  }
  return out;
})();
