/* ============================================================
   CARNA COURSE · Data model
   The course outline (modules + lessons) plus shared catalogues.
   Per-lesson CONTENT now lives in lessons/<id>/lesson.json and is
   lazy-fetched by the shell — see lessons/README.md. This file only
   holds the outline the sidebar needs up front, the grocery
   catalogue, and the video-embed URL helper.
   ============================================================ */

/* Course structure. Each lesson has an id, title, duration. `built: true`
   marks a lesson as published (shows the sidebar "available" marker);
   its content is authored in lessons/<id>/lesson.json. */
const COURSE = {
  title: 'Eating Well on a Budget',
  subtitle: 'A Carna course',
  modules: [
    {
      id: 'm1', n: '01', title: 'Why this matters',
      summary: 'Five short films on why a healthier diet is worth it — and more within reach than you think.',
      lessons: [
        { id: 'm1_1', title: 'Your health is the whole point', duration: '6 min' },
        { id: 'm1_2', title: 'Eating well costs less than you think', duration: '9 min', built: true },
        { id: 'm1_3', title: 'The picture is worse than you think', duration: '7 min' },
        { id: 'm1_4', title: 'It is easier than you fear', duration: '5 min' },
        { id: 'm1_5', title: 'Meet the villain — and get angry', duration: '6 min' },
      ],
    },
    {
      id: 'm2', n: '02', title: 'How to eat right',
      summary: 'What your body actually needs, what quietly works against it, and how to make the change stick.',
      lessons: [
        { id: 'm2_1', title: 'What you need in a day', duration: '8 min' },
        { id: 'm2_2', title: 'Foods that fill you up', duration: '6 min' },
        { id: 'm2_3', title: 'The UPF crash course', duration: '10 min' },
        { id: 'm2_4', title: 'Sugar & saturated fat are treats', duration: '7 min' },
        { id: 'm2_5', title: 'Refined grains, demystified', duration: '5 min' },
        { id: 'm2_6', title: 'Quitting the bad stuff', duration: '6 min' },
        { id: 'm2_7', title: 'Fighting cravings', duration: '6 min' },
        { id: 'm2_8', title: 'The social challenge', duration: '7 min' },
      ],
    },
    {
      id: 'm3', n: '03', title: 'Plan meals & shop smart',
      summary: 'Turn knowledge into a trolley: plan, swap, and spend less on the things that matter.',
      lessons: [
        { id: 'm3_1', title: 'Build a healthy cart', duration: '11 min' },
        { id: 'm3_2', title: 'Get the same things, cheaper', duration: '8 min' },
        { id: 'm3_3', title: 'Which foods carry what you need', duration: '9 min' },
        { id: 'm3_4', title: 'What to leave on the shelf', duration: '6 min' },
        { id: 'm3_5', title: 'The price of convenience', duration: '7 min' },
      ],
    },
    {
      id: 'm4', n: '04', title: 'How to cook',
      summary: 'The handful of skills that compound over a lifetime of good, cheap meals.',
      lessons: [
        { id: 'm4_1', title: 'Skills that grow with you', duration: '12 min' },
      ],
    },
  ],
};

/* Flattened lesson order for next / previous navigation. */
const LESSON_ORDER = COURSE.modules.flatMap(m => m.lessons.map(l => ({ ...l, moduleId: m.id, moduleN: m.n, moduleTitle: m.title })));

/* ---------- Per-lesson content ----------
   Each lesson's authored content lives in its own folder as
   `lessons/<id>/lesson.json` (an ordered list of content blocks).
   The shell lazy-fetches it on navigation; a missing/invalid file
   degrades gracefully to the "coming soon" notice. See lessons/README.md
   for the full schema. The worked reference is lessons/m1_4/lesson.json. */

/* Normalise a pasted video link into an embeddable iframe src.
   Accepts YouTube watch / youtu.be / Vimeo share links, or a URL that
   is already an embed — anything unrecognised passes straight through. */
function toEmbedUrl(url) {
  if (!url || typeof url !== 'string') return url;
  const u = url.trim();
  // already an embeddable player URL
  if (/\/embed\/|player\.vimeo\.com|youtube\.com\/embed/i.test(u)) return u;
  // youtu.be/<id>
  let m = u.match(/youtu\.be\/([\w-]{6,})/i);
  if (m) return `https://www.youtube.com/embed/${m[1]}`;
  // youtube.com/watch?v=<id>
  m = u.match(/[?&]v=([\w-]{6,})/i);
  if (m) return `https://www.youtube.com/embed/${m[1]}`;
  // youtube.com/shorts/<id>
  m = u.match(/youtube\.com\/shorts\/([\w-]{6,})/i);
  if (m) return `https://www.youtube.com/embed/${m[1]}`;
  // vimeo.com/<digits>
  m = u.match(/vimeo\.com\/(\d+)/i);
  if (m) return `https://player.vimeo.com/video/${m[1]}`;
  return u;
}

/* Grocery simulation catalogue — each item carries a price and a
   rough nutrition read used to score the basket. */
const GROCERY_ITEMS = [
  { id: 'oats', name: 'Rolled oats, 1kg', price: 1.20, tone: 'success', protein: 'high', fibre: 'high', cat: 'Whole grains', upf: false },
  { id: 'lentils', name: 'Dried red lentils, 500g', price: 1.10, tone: 'success', protein: 'high', fibre: 'high', cat: 'Legumes', upf: false },
  { id: 'beans', name: 'Tinned white beans', price: 0.65, tone: 'success', protein: 'high', fibre: 'high', cat: 'Legumes', upf: false },
  { id: 'chickpeas', name: 'Tinned chickpeas', price: 0.69, tone: 'success', protein: 'high', fibre: 'high', cat: 'Legumes', upf: false },
  { id: 'eggs', name: 'Eggs, dozen', price: 2.20, tone: 'success', protein: 'high', fibre: 'low', cat: 'Protein', upf: false },
  { id: 'frozenveg', name: 'Frozen mixed veg, 1kg', price: 1.50, tone: 'success', protein: 'low', fibre: 'high', cat: 'Vegetables', upf: false },
  { id: 'carrots', name: 'Carrots, 1kg', price: 0.55, tone: 'success', protein: 'low', fibre: 'high', cat: 'Vegetables', upf: false },
  { id: 'onions', name: 'Onions, 1kg', price: 0.75, tone: 'success', protein: 'low', fibre: 'med', cat: 'Vegetables', upf: false },
  { id: 'bananas', name: 'Bananas, 6', price: 0.85, tone: 'success', protein: 'low', fibre: 'med', cat: 'Fruit', upf: false },
  { id: 'tomatoes', name: 'Tinned tomatoes', price: 0.45, tone: 'success', protein: 'low', fibre: 'med', cat: 'Vegetables', upf: false },
  { id: 'rice', name: 'Brown rice, 1kg', price: 1.40, tone: 'success', protein: 'med', fibre: 'high', cat: 'Whole grains', upf: false },
  { id: 'yoghurt', name: 'Natural yoghurt, 500g', price: 1.30, tone: 'success', protein: 'high', fibre: 'low', cat: 'Protein', upf: false },
  { id: 'chicken', name: 'Chicken breast, 600g', price: 4.50, tone: 'neutral', protein: 'high', fibre: 'low', cat: 'Protein', upf: false },
  { id: 'mince', name: 'Beef mince, 500g', price: 4.20, tone: 'neutral', protein: 'high', fibre: 'low', cat: 'Protein', upf: false },
  { id: 'whitebread', name: 'White sliced loaf', price: 1.10, tone: 'gold', protein: 'low', fibre: 'low', cat: 'Refined grains', upf: true },
  { id: 'crisps', name: 'Crisps, 6-pack', price: 1.75, tone: 'danger', protein: 'low', fibre: 'low', cat: 'UPF snacks', upf: true },
  { id: 'soda', name: 'Cola, 2L', price: 1.85, tone: 'danger', protein: 'low', fibre: 'low', cat: 'UPF drinks', upf: true },
  { id: 'readymeal', name: 'Ready meal lasagne', price: 3.50, tone: 'danger', protein: 'med', fibre: 'low', cat: 'UPF meals', upf: true },
  { id: 'biscuits', name: 'Chocolate biscuits', price: 1.40, tone: 'danger', protein: 'low', fibre: 'low', cat: 'UPF snacks', upf: true },
  { id: 'nuggets', name: 'Frozen nuggets', price: 2.80, tone: 'danger', protein: 'med', fibre: 'low', cat: 'UPF meals', upf: true },
];

Object.assign(window, { COURSE, LESSON_ORDER, GROCERY_ITEMS, toEmbedUrl });
