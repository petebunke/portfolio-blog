import { defineArrayMember, defineField, defineType } from 'sanity';
import { defaultProfile } from '../../lib/profile-defaults';

/**
 * A single "Résumé" document: work experience, education and the résumé PDF,
 * shown under the blog on the home page. Open it from "Résumé" at the top of
 * the Studio's content list.
 */
export const profile = defineType({
  name: 'profile',
  title: 'Résumé',
  type: 'document',
  fields: [
    defineField({
      name: 'workExperience',
      title: 'Work experience',
      type: 'array',
      description: 'Shown in two columns, filled left to right, row by row. Drag to reorder.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'job',
          fields: [
            defineField({ name: 'company', type: 'string', validation: (r) => r.required() }),
            defineField({ name: 'role', title: 'Role', type: 'string' }),
            defineField({
              name: 'dates',
              type: 'string',
              description: 'e.g. January 2025 - June 2026',
            }),
          ],
          preview: {
            select: { title: 'company', role: 'role', dates: 'dates' },
            prepare: ({ title, role, dates }) => ({
              title,
              subtitle: [role, dates].filter(Boolean).join(' · '),
            }),
          },
        }),
      ],
    }),
    defineField({
      name: 'objective',
      type: 'text',
      rows: 3,
      description: 'Shown above Education.',
    }),
    defineField({
      name: 'education',
      type: 'object',
      fields: [
        defineField({ name: 'degree', type: 'string' }),
        defineField({
          name: 'schools',
          type: 'array',
          description: 'One line each.',
          of: [defineArrayMember({ type: 'string' })],
        }),
        defineField({ name: 'honors', title: 'Honors / notes', type: 'text', rows: 2 }),
      ],
    }),
    defineField({
      name: 'strengths',
      title: 'Summary of qualifications',
      type: 'array',
      description: 'One line each. Shown under Education.',
      of: [defineArrayMember({ type: 'string' })],
    }),
    defineField({
      name: 'resume',
      title: 'Résumé PDF',
      type: 'file',
      description: 'Upload your résumé here. The site shows a "Download Résumé" button for it.',
      options: { accept: 'application/pdf' },
    }),
    defineField({
      name: 'resumeLink',
      title: 'Résumé PDF link',
      type: 'url',
      description:
        'Or link to a PDF hosted elsewhere, e.g. https://petebunke.com/assets/pb_resume.pdf. If both are filled in, this link is used.',
      validation: (r) => r.uri({ scheme: ['https', 'http'] }),
    }),
  ],
  // Pre-fill a new Résumé document with the content already on the site.
  initialValue: () => ({
    workExperience: defaultProfile.workExperience.map((job, i) => ({
      _type: 'job',
      _key: `job${i}`,
      ...job,
    })),
    objective: defaultProfile.objective,
    education: {
      degree: defaultProfile.education?.degree,
      schools: defaultProfile.education?.schools,
      honors: defaultProfile.education?.honors,
    },
    strengths: defaultProfile.strengths,
  }),
  preview: { prepare: () => ({ title: 'Résumé' }) },
});
