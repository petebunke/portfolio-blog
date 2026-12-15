import { defineField, defineType } from 'sanity';

export const tag = defineType({
  name: 'tag',
  title: 'Tag',
  type: 'document',
  fields: [
    defineField({ name: 'title', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'slug',
      type: 'slug',
      description: 'Used in the URL, e.g. /tag/react',
      options: { source: 'title' },
      validation: (r) => r.required(),
    }),
  ],
});
