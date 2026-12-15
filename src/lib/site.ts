// Site-wide settings. Edit these to make the blog yours.

export const site = {
  name: 'Portfolio Blog',
  heading: 'Blog',
  description: 'Stay in the loop with the latest about our products',
  /** Your public URL, used for absolute links in the RSS feed. */
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, ''),
};
