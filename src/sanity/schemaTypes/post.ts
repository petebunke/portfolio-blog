import { defineField, defineType } from 'sanity';

export const post = defineType({
  name: 'post',
  title: 'Post',
  type: 'document',
  fields: [
    defineField({ name: 'title', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'slug',
      type: 'slug',
      description: 'Used in the URL, e.g. /blog/my-first-post',
      options: { source: 'title', maxLength: 96 },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'excerpt',
      type: 'text',
      rows: 3,
      description: 'Short summary shown on cards and under the title.',
      validation: (r) => r.max(300),
    }),
    defineField({
      name: 'mainImage',
      title: 'Cover image',
      type: 'image',
      options: { hotspot: true },
      fields: [
        { name: 'alt', title: 'Alternative text', type: 'string' },
        {
          name: 'link',
          title: 'Link',
          description:
            'Optional. Clicking the image opens this address: a full address (https://…) or a page on this site (/blog/…).',
          type: 'url',
          validation: (r) => r.uri({ allowRelative: true, scheme: ['http', 'https', 'mailto'] }),
        },
      ],
    }),
    defineField({
      name: 'scrollCover',
      title: 'Scroll cover image on hover',
      type: 'boolean',
      description:
        'For tall, full-page website screenshots: the card shows the top of the image, and scrolls down to the bottom when you hover over it.',
      initialValue: false,
    }),
    defineField({
      name: 'video',
      title: 'YouTube video',
      type: 'url',
      description:
        'Paste a YouTube link. The post page then shows the video (its thumbnail with a play button) in place of the cover image. If there is no cover image, cards use the video thumbnail too.',
      validation: (r) => r.uri({ scheme: ['https', 'http'] }),
    }),
    defineField({
      name: 'category',
      type: 'reference',
      to: [{ type: 'category' }],
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'tags',
      type: 'array',
      of: [{ type: 'reference', to: [{ type: 'tag' }] }],
    }),
    defineField({
      name: 'authors',
      type: 'array',
      of: [{ type: 'reference', to: [{ type: 'author' }] }],
    }),
    defineField({
      name: 'publishedAt',
      title: 'Published at',
      type: 'datetime',
      description: 'Posts only appear on the site once this date has passed.',
      initialValue: () => new Date().toISOString(),
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'featured',
      type: 'boolean',
      description: 'Featured posts fill the card grid at the top of the blog.',
      initialValue: false,
    }),
    defineField({ name: 'body', type: 'blockContent' }),
  ],
  orderings: [
    {
      title: 'Newest first',
      name: 'publishedAtDesc',
      by: [{ field: 'publishedAt', direction: 'desc' }],
    },
  ],
  preview: {
    select: { title: 'title', category: 'category.title', media: 'mainImage' },
    prepare: ({ title, category, media }) => ({ title, subtitle: category, media }),
  },
});
