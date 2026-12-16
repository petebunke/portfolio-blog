// Shapes used throughout the site. These match what is stored in SQLite.

/** A Portable Text block, the rich-text format Sanity uses for post bodies. */
export type PortableTextBlock = {
  _type: string;
  _key: string;
  [key: string]: unknown;
};

export type Author = {
  id: string;
  name: string;
  slug: string;
  avatarUrl: string | null;
};

export type Category = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
};

export type Tag = {
  id: string;
  slug: string;
  title: string;
};

/** Everything needed to show a post in a list or card (no body). */
export type PostSummary = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  coverImageUrl: string | null;
  coverImageAlt: string | null;
  /** Optional address the post page's cover image links to. */
  coverImageLink: string | null;
  /** A YouTube link; shown as the playable featured image on the post page. */
  videoUrl: string | null;
  /** Scroll the card image from top to bottom on hover (tall screenshots). */
  scrollCover: boolean;
  category: Category | null;
  tags: Tag[];
  authors: Author[];
  publishedAt: string; // ISO date string
  featured: boolean;
  readingMinutes: number;
};

export type Post = PostSummary & {
  body: PortableTextBlock[];
};

export type WorkExperience = {
  company: string;
  role: string;
  dates: string;
};

export type Education = {
  degree: string;
  schools: string[];
  honors: string | null;
};

/** The résumé sections shown under the blog on the home page. */
export type Profile = {
  workExperience: WorkExperience[];
  /** The "Objective" paragraph. */
  objective: string | null;
  education: Education | null;
  /** The "Summary of qualifications" list. */
  strengths: string[];
  /** The uploaded résumé PDF, if any. */
  resume: { url: string; size: number | null; filename: string | null } | null;
  /** A résumé PDF hosted elsewhere; used instead of `resume` when set. */
  resumeLink?: string | null;
};

/**
 * A full copy of the blog's content. Both the demo seed and the Sanity sync
 * produce one of these, and it gets written to SQLite in one go.
 */
export type ContentSnapshot = {
  categories: (Omit<Category, 'description'> & {
    description?: string | null;
    sortOrder?: number | null;
  })[];
  tags: Tag[];
  authors: (Omit<Author, 'slug' | 'avatarUrl'> & {
    slug?: string | null;
    avatarUrl?: string | null;
  })[];
  /** null = no Résumé document in Sanity yet; the built-in defaults are used. */
  profile?: Profile | null;
  posts: {
    id: string;
    slug: string;
    title: string;
    excerpt?: string | null;
    coverImageUrl?: string | null;
    coverImageAlt?: string | null;
    coverImageLink?: string | null;
    videoUrl?: string | null;
    scrollCover?: boolean | null;
    categoryId?: string | null;
    tagIds?: string[] | null;
    authorIds?: string[] | null;
    publishedAt: string;
    featured?: boolean | null;
    body?: PortableTextBlock[] | null;
  }[];
};
