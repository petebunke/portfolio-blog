'use client';

// Configuration for the Sanity Studio that runs at /studio.

import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { visionTool } from '@sanity/vision';
import { apiVersion, dataset, projectId } from './src/sanity/env';
import { schemaTypes } from './src/sanity/schemaTypes';

export default defineConfig({
  name: 'default',
  title: 'Portfolio Blog',
  basePath: '/studio',
  projectId: projectId || 'missing-project-id',
  dataset,
  schema: { types: schemaTypes },
  plugins: [
    structureTool(),
    // "Vision" lets you try GROQ queries inside the Studio.
    visionTool({ defaultApiVersion: apiVersion }),
  ],
});
