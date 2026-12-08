import type { ImageMetadata } from 'astro';

// All photographs are the original work of Sincerely Productions.
// Categories mirror the site's own portfolio: Artists, Travel, Fashion.
// The runway series (runway-01…18) is supplied by the studio; the untouched originals
// live in /originals/runway and the masters here are those files with only the white
// print mat removed (see originals/runway/README.md).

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
  // — Fashion: listed in editorial order (see `editorial` below)
  { id: 'runway-01', category: 'fashion', alt: 'Black-and-white wide view down a runway in a tree-lined atrium, guests seated along both sides and a model in a wide-brimmed hat walking far down the floor' },
  { id: 'runway-02', category: 'fashion', alt: 'A model in a white hood, sleeveless top and wide white trousers walks the runway with head bowed' },
  { id: 'runway-03', category: 'fashion', alt: 'A model in hoop earrings looks back over the shoulder, wearing a strapless patchwork top and a tiered skirt' },
  { id: 'runway-04', category: 'fashion', alt: 'A model in a wide-brimmed sheer hat, bralette and long black ruffled coat strides down the runway' },
  { id: 'runway-05', category: 'fashion', alt: 'A model in a laced corset top, ruffled skirt and thigh-high boots poses with a hand on the hip' },
  { id: 'runway-06', category: 'fashion', alt: 'A model in a long white hooded drape walks the runway, glancing toward the camera' },
  { id: 'runway-07', category: 'fashion', alt: 'A model in a dark denim jacket and lace-up flared jeans stands square to the camera with a steady stare' },
  { id: 'runway-08', category: 'fashion', alt: 'A model holds the brim of a wide sheer hat across the face, a black ruffled coat falling to strappy heels' },
  { id: 'runway-09', category: 'fashion', alt: 'A model in a white hooded jacket and asymmetric skirt walks before seated guests, one hand at the collar' },
  { id: 'runway-10', category: 'fashion', alt: 'A model in a white hood, sleeveless top and wide trousers turns toward the camera mid-stride' },
  { id: 'runway-11', category: 'fashion', alt: 'A model in a laced halter top and low-rise trousers edged with safety pins stands with weight on one leg, facing the camera' },
  { id: 'runway-12', category: 'fashion', alt: 'A model in a wide-brimmed hat and long black coat raises one hand beneath the atrium trees' },
  { id: 'runway-13', category: 'fashion', alt: 'A model in a white hooded jacket walks the runway in front of a window wall and rows of guests' },
  { id: 'runway-14', category: 'fashion', alt: 'A model in dark denim with braided hair stands feet apart on the polished floor, facing the camera' },
  { id: 'runway-15', category: 'fashion', alt: 'A model in a lace headpiece, a dark corset with a lace band and a tiered white skirt faces the camera' },
  { id: 'runway-16', category: 'fashion', alt: 'A model in a wide sheer hat that hides the face and a long black ruffled coat walks past in profile, light catching strappy heels' },
  { id: 'runway-17', category: 'fashion', alt: 'A model in a white hooded jacket pauses before a large planter, a hand raised to the collar' },
  { id: 'runway-18', category: 'fashion', alt: 'A model in a laced halter top on a chain strap and low-rise trousers edged with safety pins stands square to the camera beside a large planter' },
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

/**
 * Portfolio order: interleaves categories so the "All" view reads as one edit.
 * Each category keeps its own order, so filtering to Fashion yields the editorial sequence.
 */
export const portfolio: Photo[] = (() => {
  const by = (c: Category) => list.filter((p) => p.category === c);
  const a = by('artists');
  const t = by('travel');
  const f = by('fashion');
  const out: Photo[] = [];
  let ai = 0;
  let ti = 0;
  let fi = 0;
  // three artist frames, a fashion frame, a travel frame — then any remainder
  while (ai < a.length || ti < t.length || fi < f.length) {
    for (let k = 0; k < 3 && ai < a.length; k++) out.push(a[ai++]);
    if (fi < f.length) out.push(f[fi++]);
    if (ti < t.length) out.push(t[ti++]);
  }
  return out;
})();

/**
 * Fashion editorial. When the Fashion filter is active the portfolio becomes a sequence of
 * spreads: d = [column, span, drop] on a 12-column page (≥ 900px), m = [column, span, drop]
 * on a 6-column page. Drops are in vw. Whole frames only: nothing is cropped.
 * The sequence opens on the wide runway frame and keeps frames of the same model apart.
 */
export type Placement = [col: number, span: number, drop?: number];
export const editorial: Record<string, { d: Placement; m: Placement; end?: boolean }> = {
  'runway-01': { d: [1, 6], m: [1, 6] },
  'runway-02': { d: [8, 4], m: [2, 5], end: true },
  'runway-03': { d: [2, 4, 6], m: [1, 4] },
  'runway-04': { d: [8, 3, 16], m: [3, 4] },
  'runway-05': { d: [4, 5], m: [1, 6] },
  'runway-06': { d: [1, 3], m: [1, 3] },
  'runway-07': { d: [5, 4, 7], m: [4, 3, 14] },
  'runway-08': { d: [10, 3, 15], m: [2, 5] },
  'runway-09': { d: [2, 4], m: [1, 4] },
  'runway-10': { d: [7, 6], m: [1, 6] },
  'runway-11': { d: [1, 4, 4], m: [1, 3] },
  'runway-12': { d: [6, 3, 14], m: [4, 3, 14] },
  'runway-13': { d: [10, 3], m: [2, 5] },
  'runway-14': { d: [3, 5], m: [1, 5] },
  'runway-15': { d: [9, 4, 12], m: [3, 4] },
  'runway-16': { d: [4, 5], m: [1, 6] },
  'runway-17': { d: [1, 6], m: [1, 5] },
  'runway-18': { d: [8, 4], m: [3, 4], end: true },
  'fashion-01': { d: [5, 4], m: [2, 4] },
};
