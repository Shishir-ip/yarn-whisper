import { SITE_URL, slugify } from './utils';

// Keyword-targeted SEO landing data per category. Slugs are clean, indexable URLs.
export const CATEGORY_SEO = {
  'Flowers': {
    slug: 'crochet-flowers',
    label: 'Crochet Flowers',
    title: 'Crochet Flowers Price in Bangladesh',
    intro: 'Looking for crochet flowers that never wilt? Every bloom here is crocheted by hand in Bangladesh — roses, lilies and bouquets made with soft, colourfast yarn. Unlike fresh flowers, a crochet bouquet keeps its shape and colour for years, which makes it a favourite gift for birthdays, anniversaries and Valentine\u2019s Day. Prices depend on the number of stems and the detail of each petal; single stems start low, while full bouquets sit at the top of the range.',
    extra: 'Each flower is shaped stitch by stitch over 2–6 hours of handwork, with wire-free stems that are safe to keep around children. You can order a single stem as a small token, or a full bouquet as a keepsake gift — we deliver anywhere in Bangladesh.',
  },
  'Hair Flowers': {
    slug: 'crochet-hair-flowers',
    label: 'Crochet Hair Flowers',
    title: 'Crochet Hair Flowers Price in BD',
    intro: 'Crochet hair flowers are the easiest way to add a handmade touch to everyday hair — a lily, rose or blossom pinned to a bun, braid or half-up style. Ours are crocheted from lightweight yarn so they sit comfortably all day without pulling. Each piece attaches with a secure clip or pin, and the petals keep their shape through regular wear.',
    extra: 'Popular for weddings, holud ceremonies and school functions, crochet hair flowers pair beautifully with sarees and panjabis. Browse the designs below — every one is handmade in Bangladesh and can be recreated in your favourite colour on request.',
  },
  'Keychains': {
    slug: 'crochet-keychains',
    label: 'Crochet Keychains',
    title: 'Crochet Keychain Price in Bangladesh',
    intro: 'A crochet keychain is a small piece of handmade joy for your keys, bag or backpack. Our keychains — chicks, octopuses, daisies, moons and more — are crocheted tightly so they survive daily use, with sturdy metal rings that do not bend open. They are one of the most affordable handmade gifts in Bangladesh, and a favourite for return gifts and friendship tokens.',
    extra: 'Because each character is stitched by hand, tiny differences make every keychain one of a kind. Buying several? Message us — we can match colours for party favours or classroom gifts.',
  },
  'Bag Charms': {
    slug: 'crochet-bag-charms',
    label: 'Crochet Bag Charms',
    title: 'Crochet Bag Charms Price in BD',
    intro: 'Crochet bag charms turn an ordinary handbag or school bag into something personal. Sunflowers, stars, marigolds and bows — each charm is crocheted with dense stitches and finished with a strong clasp so it stays put. They are light enough for small bags and bold enough to be noticed.',
    extra: 'Bag charms are our most-gifted category: affordable, colourful and genuinely handmade. Pick a flower that matches your bag, or ask for a custom colourway — we crochet every charm to order in Bangladesh.',
  },
  'Hair Clips': {
    slug: 'crochet-hair-clips',
    label: 'Crochet Hair Clips',
    title: 'Crochet Hair Clips Price in Bangladesh',
    intro: 'Handmade crochet hair clips — snap clips, claw clips and bow clips decorated with roses, tulips, hearts and sunflowers. The crochet cover is stitched directly onto a firm clip base, so it holds hair securely without slipping. Prices vary with the clip type and the detail of the flower on top.',
    extra: 'Sold singly or in pairs, crochet hair clips are gentle on children\u2019s hair and popular for school, parties and everyday wear. Every clip is made by hand in Bangladesh; custom colours are welcome.',
  },
  'Clips': {
    slug: 'crochet-clips',
    label: 'Crochet Clips',
    title: 'Crochet Clips Price in BD',
    intro: 'Small handmade crochet clips for hair, bags and gifts — stitched one by one in Bangladesh. An affordable way to own or gift something truly handmade.',
    extra: 'Each clip is finished with a secure base and colourfast yarn, so it keeps its look through daily use.',
  },
  'Amigurumi': {
    slug: 'amigurumi-bangladesh',
    label: 'Amigurumi',
    title: 'Amigurumi Price in Bangladesh — Handmade Crochet Toys',
    intro: 'Amigurumi is the Japanese art of crocheting small stuffed creatures — bunnies, bears, chicks and more. Ours are stitched with baby-safe yarn and firm stuffing, with embroidered features instead of small plastic parts, so they are suitable for children. Each toy takes many hours of handwork, which is reflected in the price.',
    extra: 'An amigurumi makes a memorable baby-shower or birthday gift because it is genuinely one of a kind. Want a specific animal or colour? Request a custom piece and we will crochet it for you.',
  },
  'Gajra': {
    slug: 'crochet-gajra',
    label: 'Crochet Gajra',
    title: 'Crochet Gajra Price in Bangladesh',
    intro: 'A crochet gajra gives you the classic look of a flower garland for hair — without the wilting. Hand-stitched blossoms on a soft, flexible base that wraps around a bun or braid and stays fresh-looking through the whole event. A favourite for weddings, holud and festive days.',
    extra: 'Unlike fresh gajra, a crochet one can be kept and reused for years. Each is crocheted to order in Bangladesh; message us for custom flower colours to match your outfit.',
  },
  'Home Decor': {
    slug: 'crochet-home-decor',
    label: 'Crochet Home Decor',
    title: 'Crochet Home Decor Price in BD',
    intro: 'Handmade crochet pieces for your home — mirror decorations, coasters and keepsakes that add warmth to a room. Every item is crocheted by hand in Bangladesh with durable yarn chosen to hold its shape.',
    extra: 'Crochet decor makes a thoughtful housewarming gift. Larger pieces take days of handwork; you can see the exact price of each design below.',
  },
  'Accessories': {
    slug: 'crochet-accessories',
    label: 'Crochet Accessories',
    title: 'Crochet Accessories Price in Bangladesh',
    intro: 'Practical handmade crochet accessories — sunglass holders, straps and small everyday pieces, crocheted tightly so they hold up to daily use. Each one is made by hand in Bangladesh.',
    extra: 'Looking for a specific accessory? Send a custom request with a photo and we will tell you the price and making time before you order.',
  },
  'Baby': {
    slug: 'crochet-baby-items',
    label: 'Crochet Baby Items',
    title: 'Crochet Baby Items Price in BD — Booties & Sets',
    intro: 'Soft crochet booties and baby sets, stitched with gentle yarn and no small detachable parts. Handmade baby items are a cherished gift for newborns and first birthdays — and each pair is made to order in Bangladesh.',
    extra: 'Choose your colourway at checkout or send a custom request; we will confirm details by phone before crafting.',
  },
  'Wearables': {
    slug: 'crochet-wearables',
    label: 'Crochet Wearables',
    title: 'Crochet Wearables Price in Bangladesh',
    intro: 'Crochet tops, granny-square pieces and wearables, handmade stitch by stitch. Each garment takes days of handwork, fitted and finished by hand in Bangladesh.',
    extra: 'Wearables are made to order — share your size and colour preference and we will confirm the price and timeline before starting.',
  },
};

export function categorySlug(name) {
  return CATEGORY_SEO[name]?.slug || slugify(name || 'other');
}

export function categoryBySlug(slug) {
  const hit = Object.entries(CATEGORY_SEO).find(([, v]) => v.slug === slug);
  if (hit) return { name: hit[0], ...hit[1] };
  // Fallback for categories added later from admin: match by slugified name.
  return null;
}

export function categorySeo(name) {
  return CATEGORY_SEO[name] || {
    slug: slugify(name || 'other'),
    label: name || 'Handmade',
    title: `${name || 'Handmade'} Price in Bangladesh — Handmade Crochet`,
    intro: `Handmade ${String(name || '').toLowerCase()} pieces, crocheted one by one in Bangladesh. Every item below is made by hand with colourfast yarn — browse the designs and exact prices.`,
    extra: 'Want a colour or design you do not see here? Send a custom request and we will crochet it for you.',
  };
}

export function breadcrumbLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: SITE_URL + path,
    })),
  };
}

export function faqLd(faqs) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(([q, a]) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };
}

export const ORG_LD = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Yarn Whisper',
  url: SITE_URL,
  logo: SITE_URL + '/logo.jpg',
  description: 'Handmade crochet flowers, hair clips, keychains, bag charms and keepsakes — crocheted by hand in Bangladesh with nationwide delivery.',
  areaServed: 'BD',
  sameAs: ['https://www.facebook.com/share/1AMDhES7zD/'],
};

export const WEBSITE_LD = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Yarn Whisper',
  url: SITE_URL,
  description: 'Buy handmade crochet online in Bangladesh — flowers, clips, keychains and custom pieces.',
};