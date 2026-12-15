// Site-wide settings. Edit these to make the blog yours.

export const site = {
  name: 'Portfolio Blog',
  heading: 'Pete Bunke',
  description: 'Designer. Developer. Director.',
  /** Your public URL, used for absolute links in the RSS feed. */
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, ''),
};
