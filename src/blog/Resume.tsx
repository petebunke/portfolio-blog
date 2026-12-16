'use client';

import { ViewTransition } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import type { Profile } from '@/lib/types';
import { enterClass, onCategoryNav } from './categoryTransition';

// Work experience is laid out in this many columns, filled left to right.
const COLUMNS = 2;

function fileSize(bytes: number | null) {
  return bytes ? `${Math.round(bytes / 1000)} kB ` : '';
}

/**
 * One row split in half, lined up with the two "Related work" columns above:
 * "Work experience" on the left (in two columns, filled left to right) and
 * Objective, Education and "Summary of qualifications" on the right.
 */
export default function Resume({ profile }: { profile: Profile }) {
  const { workExperience, objective, education, resume, strengths } = profile;
  // The right-hand column: Objective, Education and "Summary of qualifications".
  const hasEducation = Boolean(objective || education || resume || strengths.length > 0);
  if (workExperience.length === 0 && !hasEducation) return null;

  // Shown under "Summary of qualifications" (or on its own if that's empty).
  const downloadButton = resume && (
    <Box sx={{ mt: strengths.length > 0 ? 4 : 0 }}>
      <Button
        variant="outlined"
        // ?dl= makes Sanity's file server send it as a download.
        href={`${resume.url}?dl=${encodeURIComponent(resume.filename ?? 'resume.pdf')}`}
        sx={{ whiteSpace: 'nowrap' }}
      >
        Download Résumé ({fileSize(resume.size)}PDF)
      </Button>
    </Box>
  );

  return (
    // Fades along with the cards when switching category (it's only on the home page).
    <ViewTransition
      enter={onCategoryNav(enterClass(9))}
      exit={onCategoryNav('vt-out')}
      default="none"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
        <Divider />
        <Grid component="section" container spacing={{ xs: 6, md: 8 }} columns={12}>
          {workExperience.length > 0 && (
            <Grid size={{ xs: 12, md: hasEducation ? 6 : 12 }}>
              <Typography variant="h2" gutterBottom>
                Work experience
              </Typography>
              {/* A CSS grid filled left to right, row by row; items side by side
                always line up at the top. One column on phones. */}
              <Box
                sx={{
                  mt: 4,
                  display: 'grid',
                  gap: 4,
                  gridTemplateColumns: { xs: '1fr', sm: `repeat(${COLUMNS}, 1fr)` },
                }}
              >
                {workExperience.map((job, i) => (
                  <Box key={i} sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Typography variant="h6" component="h3">
                      {job.company}
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      {job.role}
                    </Typography>
                    <Typography variant="caption">{job.dates}</Typography>
                  </Box>
                ))}
              </Box>
            </Grid>
          )}

          {hasEducation && (
            <Grid
              size={{ xs: 12, md: workExperience.length > 0 ? 6 : 12 }}
              // Space between the sections in this column.
              sx={{ display: 'flex', flexDirection: 'column', gap: 8 }}
            >
              {objective && (
                <Box>
                  <Typography variant="h2" gutterBottom>
                    Objective
                  </Typography>
                  <Typography variant="body1" sx={{ mt: 4, color: 'text.secondary' }}>
                    {objective}
                  </Typography>
                </Box>
              )}

              {education && (
                <Box>
                  <Typography variant="h2" gutterBottom>
                    Education
                  </Typography>
                  <Box sx={{ mt: 4, display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Typography variant="h6" component="h3">
                      {education.degree}
                    </Typography>
                    {education.schools.map((school) => (
                      <Typography key={school} variant="body2" sx={{ color: 'text.secondary' }}>
                        {school}
                      </Typography>
                    ))}
                    {education.honors && (
                      <Typography variant="caption" sx={{ mt: 1 }}>
                        {education.honors}
                      </Typography>
                    )}
                  </Box>
                </Box>
              )}

              {strengths.length > 0 && (
                <Box>
                  <Typography variant="h2" gutterBottom>
                    Summary of qualifications
                  </Typography>
                  <Box
                    component="ul"
                    sx={{
                      mt: 4,
                      mb: 0,
                      p: 0,
                      listStyle: 'none',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 1,
                    }}
                  >
                    {strengths.map((strength) => (
                      <Typography
                        key={strength}
                        component="li"
                        variant="body2"
                        sx={{ color: 'text.secondary' }}
                      >
                        {strength}
                      </Typography>
                    ))}
                  </Box>
                  {downloadButton}
                </Box>
              )}

              {strengths.length === 0 && downloadButton}
            </Grid>
          )}
        </Grid>
      </div>
    </ViewTransition>
  );
}
