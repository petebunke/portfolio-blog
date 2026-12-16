import { defineArrayMember, defineField, defineType } from 'sanity';

/** The rich-text editor used for post bodies. */
export const blockContent = defineType({
  name: 'blockContent',
  title: 'Body',
  type: 'array',
  of: [
    defineArrayMember({
      type: 'block',
      styles: [
        { title: 'Normal', value: 'normal' },
        { title: 'Heading 2', value: 'h2' },
        { title: 'Heading 3', value: 'h3' },
        { title: 'Heading 4', value: 'h4' },
        { title: 'Quote', value: 'blockquote' },
      ],
      lists: [
        { title: 'Bullet', value: 'bullet' },
        { title: 'Numbered', value: 'number' },
      ],
      marks: {
        decorators: [
          { title: 'Bold', value: 'strong' },
          { title: 'Italic', value: 'em' },
          { title: 'Code', value: 'code' },
        ],
        annotations: [
          {
            name: 'link',
            title: 'Link',
            type: 'object',
            fields: [{ name: 'href', title: 'URL', type: 'url' }],
          },
        ],
      },
    }),
    defineArrayMember({
      type: 'image',
      options: { hotspot: true },
      fields: [
        { name: 'alt', title: 'Alternative text', type: 'string' },
        { name: 'caption', title: 'Caption', type: 'string' },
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
    defineArrayMember({
      name: 'youtube',
      title: 'YouTube video',
      type: 'object',
      fields: [
        defineField({
          name: 'url',
          title: 'YouTube link',
          type: 'url',
          validation: (r) => r.required(),
        }),
        defineField({ name: 'caption', title: 'Caption', type: 'string' }),
      ],
      preview: {
        select: { title: 'caption', subtitle: 'url' },
        prepare: ({ title, subtitle }) => ({ title: title || 'YouTube video', subtitle }),
      },
    }),
    defineArrayMember({
      name: 'ctaButtons',
      title: 'Buttons',
      description: 'A row of buttons linking to your work. Shown two per row.',
      type: 'object',
      fields: [
        defineField({
          name: 'buttons',
          title: 'Buttons',
          type: 'array',
          validation: (r) => r.required().min(1),
          of: [
            defineArrayMember({
              name: 'ctaButton',
              title: 'Button',
              type: 'object',
              fields: [
                defineField({
                  name: 'label',
                  title: 'Label',
                  description: 'For example "View live site" or "See the full case study".',
                  type: 'string',
                  validation: (r) => r.required(),
                }),
                defineField({
                  name: 'url',
                  title: 'Link',
                  description: 'A full address (https://…), or a page on this site (/blog/…).',
                  type: 'url',
                  validation: (r) =>
                    r.required().uri({ allowRelative: true, scheme: ['http', 'https', 'mailto'] }),
                }),
              ],
              preview: { select: { title: 'label', subtitle: 'url' } },
            }),
          ],
        }),
      ],
      preview: {
        select: { buttons: 'buttons' },
        prepare: ({ buttons }: { buttons?: { label?: string }[] }) => ({
          title:
            (buttons ?? [])
              .map((b) => b.label)
              .filter(Boolean)
              .join(' · ') || 'Buttons',
          subtitle: 'Buttons',
        }),
      },
    }),
  ],
});
