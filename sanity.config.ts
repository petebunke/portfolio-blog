'use client';

// Configuration for the Sanity Studio that runs at /studio.

import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { visionTool } from '@sanity/vision';
import { apiVersion, dataset, projectId } from './src/sanity/env';
import { schemaTypes } from './src/sanity/schemaTypes';

// There is only ever one Résumé document, with this fixed ID.
const PROFILE_ID = 'profile';

export default defineConfig({
  name: 'default',
  title: 'Portfolio Blog',
  basePath: '/studio',
  projectId: projectId || 'missing-project-id',
  dataset,
  schema: {
    types: schemaTypes,
    // Don't offer "new Résumé" anywhere: it's opened from the list below.
    templates: (templates) => templates.filter((t) => t.schemaType !== 'profile'),
  },
  document: {
    // No duplicating or deleting the one Résumé document.
    actions: (actions, context) =>
      context.schemaType === 'profile'
        ? actions.filter((a) => !['duplicate', 'delete'].includes(a.action ?? ''))
        : actions,
  },
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Content')
          .items([
            S.listItem()
              .title('Résumé')
              .id(PROFILE_ID)
              .child(S.document().schemaType('profile').documentId(PROFILE_ID).title('Résumé')),
            S.divider(),
            ...S.documentTypeListItems().filter((item) => item.getId() !== 'profile'),
          ]),
    }),
    // "Vision" lets you try GROQ queries inside the Studio.
    visionTool({ defaultApiVersion: apiVersion }),
  ],
});
