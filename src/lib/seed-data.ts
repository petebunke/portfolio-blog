// Demo content taken from the MUI blog template, so the site has something to
// show before Sanity is connected. Run `npm run sanity:import-demo` to copy
// this same content into Sanity as a starting point.

import type { ContentSnapshot, PortableTextBlock } from './types';

let keyCounter = 0;
const key = () => `k${(keyCounter++).toString(36)}`;

function block(
  text: string,
  style: 'normal' | 'h2' | 'h3' | 'blockquote' = 'normal',
  listItem?: 'bullet' | 'number',
): PortableTextBlock {
  return {
    _type: 'block',
    _key: key(),
    style,
    markDefs: [],
    children: [{ _type: 'span', _key: key(), text, marks: [] }],
    ...(listItem ? { listItem, level: 1 } : {}),
  };
}

function demoBody(intro: string, topic: string): PortableTextBlock[] {
  return [
    block(intro),
    block(
      `In this post we walk through how we approached ${topic}, what we learned along the way, and where we're heading next. It's a look behind the curtain at the decisions, trade-offs and small wins that added up to something bigger.`,
    ),
    block('Where we started', 'h2'),
    block(
      'Every project begins with a problem worth solving. Ours was a familiar one: the tools and processes we had were good enough, but "good enough" was quietly costing us time, focus and momentum. We set out to understand where the friction really was before changing anything.',
    ),
    block(
      'We spent the first few weeks listening: interviewing the people closest to the work, reviewing what had been tried before, and measuring the things that mattered instead of the things that were easy to count.',
    ),
    block(
      'The best improvements rarely come from a single big idea. They come from a steady stream of small, well-understood changes.',
      'blockquote',
    ),
    block('What we changed', 'h2'),
    block('A few principles guided every decision we made:'),
    block('Start with the people doing the work, not the tooling.', 'normal', 'bullet'),
    block('Prefer simple, reversible changes over big rewrites.', 'normal', 'bullet'),
    block('Measure before and after, and share the results openly.', 'normal', 'bullet'),
    block(
      'With those in place, we shipped improvements in small increments, gathering feedback after each one. Some ideas worked better than expected; others we rolled back quickly. Both outcomes taught us something.',
    ),
    block("What's next", 'h2'),
    block(
      `We're far from done. Over the coming months we'll keep iterating on ${topic}, and we'll keep sharing what we learn here. If you have questions or ideas, we'd love to hear from you.`,
    ),
  ];
}

const categories: ContentSnapshot['categories'] = [
  { id: 'category-company', slug: 'company', title: 'Company', description: 'News, culture and milestones from our team.' },
  { id: 'category-product', slug: 'product', title: 'Product', description: 'Releases, features and product thinking.' },
  { id: 'category-design', slug: 'design', title: 'Design', description: 'Design trends, process and insights.' },
  { id: 'category-engineering', slug: 'engineering', title: 'Engineering', description: 'How we build, ship and scale.' },
];

const tags: ContentSnapshot['tags'] = [
  { id: 'tag-ai', slug: 'ai', title: 'AI' },
  { id: 'tag-culture', slug: 'culture', title: 'Culture' },
  { id: 'tag-releases', slug: 'releases', title: 'Releases' },
  { id: 'tag-security', slug: 'security', title: 'Security' },
  { id: 'tag-sustainability', slug: 'sustainability', title: 'Sustainability' },
  { id: 'tag-tooling', slug: 'tooling', title: 'Tooling' },
  { id: 'tag-trends', slug: 'trends', title: 'Trends' },
  { id: 'tag-ux', slug: 'ux', title: 'UX' },
];

const authors: ContentSnapshot['authors'] = [
  { id: 'author-remy-sharp', name: 'Remy Sharp', slug: 'remy-sharp' },
  { id: 'author-travis-howard', name: 'Travis Howard', slug: 'travis-howard' },
  { id: 'author-cindy-baker', name: 'Cindy Baker', slug: 'cindy-baker' },
  { id: 'author-agnes-walker', name: 'Agnes Walker', slug: 'agnes-walker' },
  { id: 'author-trevor-henderson', name: 'Trevor Henderson', slug: 'trevor-henderson' },
  { id: 'author-erica-johns', name: 'Erica Johns', slug: 'erica-johns' },
  { id: 'author-kate-morrison', name: 'Kate Morrison', slug: 'kate-morrison' },
];

type DemoPost = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  tags: string[];
  authors: string[];
  publishedAt: string;
  image: number;
  featured?: boolean;
  topic: string;
};

const demoPosts: DemoPost[] = [
  // The first six are "featured" and fill the card grid at the top of the
  // home page, just like the template.
  {
    slug: 'revolutionizing-software-development-with-cutting-edge-tools',
    title: 'Revolutionizing software development with cutting-edge tools',
    excerpt: 'Our latest engineering tools are designed to streamline workflows and boost productivity. Discover how these innovations are transforming the software development landscape.',
    category: 'engineering', tags: ['tooling', 'ai'], authors: ['remy-sharp', 'travis-howard'],
    publishedAt: '2026-12-01T09:00:00.000Z', image: 1, featured: true, topic: 'developer tooling',
  },
  {
    slug: 'innovative-product-features-that-drive-success',
    title: 'Innovative product features that drive success',
    excerpt: 'Explore the key features of our latest product release that are helping businesses achieve their goals. From user-friendly interfaces to robust functionality, learn why our product stands out.',
    category: 'product', tags: ['releases', 'ux'], authors: ['erica-johns'],
    publishedAt: '2026-11-24T09:00:00.000Z', image: 2, featured: true, topic: 'our latest release',
  },
  {
    slug: 'designing-for-the-future-trends-and-insights',
    title: 'Designing for the future: trends and insights',
    excerpt: 'Stay ahead of the curve with the latest design trends and insights. Our design team shares their expertise on creating intuitive and visually stunning user experiences.',
    category: 'design', tags: ['trends', 'ux'], authors: ['kate-morrison'],
    publishedAt: '2026-11-17T09:00:00.000Z', image: 3, featured: true, topic: 'design trends',
  },
  {
    slug: 'our-companys-journey-milestones-and-achievements',
    title: "Our company's journey: milestones and achievements",
    excerpt: "Take a look at our company's journey and the milestones we've achieved along the way. From humble beginnings to industry leader, discover our story of growth and success.",
    category: 'company', tags: ['culture'], authors: ['cindy-baker'],
    publishedAt: '2026-11-10T09:00:00.000Z', image: 4, featured: true, topic: 'our growth as a company',
  },
  {
    slug: 'pioneering-sustainable-engineering-solutions',
    title: 'Pioneering sustainable engineering solutions',
    excerpt: "Learn about our commitment to sustainability and the innovative engineering solutions we're implementing to create a greener future. Discover the impact of our eco-friendly initiatives.",
    category: 'engineering', tags: ['sustainability'], authors: ['agnes-walker', 'trevor-henderson'],
    publishedAt: '2026-11-03T09:00:00.000Z', image: 45, featured: true, topic: 'sustainable engineering',
  },
  {
    slug: 'maximizing-efficiency-with-our-latest-product-updates',
    title: 'Maximizing efficiency with our latest product updates',
    excerpt: 'Our recent product updates are designed to help you maximize efficiency and achieve more. Get a detailed overview of the new features and improvements that can elevate your workflow.',
    category: 'product', tags: ['releases'], authors: ['travis-howard'],
    publishedAt: '2026-10-27T09:00:00.000Z', image: 6, featured: true, topic: 'product efficiency',
  },
  // The rest are listed under "Related work".
  {
    slug: 'the-future-of-ai-in-software-engineering',
    title: 'The future of AI in software engineering',
    excerpt: 'Artificial intelligence is revolutionizing software engineering. Explore how AI-driven tools are enhancing development processes and improving software quality.',
    category: 'engineering', tags: ['ai', 'tooling'], authors: ['remy-sharp', 'travis-howard'],
    publishedAt: '2026-10-20T09:00:00.000Z', image: 7, topic: 'AI-assisted engineering',
  },
  {
    slug: 'driving-growth-with-user-centric-product-design',
    title: 'Driving growth with user-centric product design',
    excerpt: 'Our user-centric product design approach is driving significant growth. Learn about the strategies we employ to create products that resonate with users.',
    category: 'product', tags: ['ux'], authors: ['erica-johns'],
    publishedAt: '2026-10-13T09:00:00.000Z', image: 8, topic: 'user-centric design',
  },
  {
    slug: 'embracing-minimalism-in-modern-design',
    title: 'Embracing minimalism in modern design',
    excerpt: 'Minimalism is a key trend in modern design. Discover how our design team incorporates minimalist principles to create clean and impactful user experiences.',
    category: 'design', tags: ['trends'], authors: ['kate-morrison'],
    publishedAt: '2026-10-06T09:00:00.000Z', image: 9, topic: 'minimalist design',
  },
  {
    slug: 'cultivating-a-culture-of-innovation',
    title: 'Cultivating a culture of innovation',
    excerpt: 'Innovation is at the heart of our company culture. Learn about the initiatives we have in place to foster creativity and drive groundbreaking solutions.',
    category: 'company', tags: ['culture'], authors: ['cindy-baker'],
    publishedAt: '2026-09-29T09:00:00.000Z', image: 10, topic: 'innovation culture',
  },
  {
    slug: 'advancing-cybersecurity-with-next-gen-solutions',
    title: 'Advancing cybersecurity with next-gen solutions',
    excerpt: 'Our next-generation cybersecurity solutions are setting new standards in the industry. Discover how we protect our clients from evolving cyber threats.',
    category: 'engineering', tags: ['security'], authors: ['agnes-walker', 'trevor-henderson'],
    publishedAt: '2026-09-22T09:00:00.000Z', image: 11, topic: 'cybersecurity',
  },
  {
    slug: 'enhancing-customer-experience-through-innovation',
    title: 'Enhancing customer experience through innovation',
    excerpt: 'Our innovative approaches are enhancing customer experience. Learn about the new features and improvements that are delighting our users.',
    category: 'product', tags: ['ux', 'releases'], authors: ['travis-howard'],
    publishedAt: '2026-09-15T09:00:00.000Z', image: 12, topic: 'customer experience',
  },
];

export function getSeedSnapshot(): ContentSnapshot {
  keyCounter = 0;
  return {
    categories,
    tags,
    authors,
    posts: demoPosts.map((p) => ({
      id: `post-${p.slug}`.slice(0, 120),
      slug: p.slug,
      title: p.title,
      excerpt: p.excerpt,
      coverImageUrl: `https://picsum.photos/seed/blog-${p.image}/1600/900`,
      coverImageAlt: p.title,
      categoryId: `category-${p.category}`,
      tagIds: p.tags.map((t) => `tag-${t}`),
      authorIds: p.authors.map((a) => `author-${a}`),
      publishedAt: p.publishedAt,
      featured: p.featured ?? false,
      body: demoBody(p.excerpt, p.topic),
    })),
  };
}
