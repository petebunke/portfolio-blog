'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import type { Profile } from '@/lib/types';

// Work experience is split into this many columns, filled top to bottom.
const COLUMNS = 2;

function fileSize(bytes: number | null) {
  return bytes ? `${Math.round(bytes / 1000)} kB ` : '';
}

/**
 * One row split in half, lined up with the two "Related work" columns above:
 * "Work experience" on the left (in two columns, filled top to bottom) and
 * "Education" on the right.
 */
export default function Resume({ profile }: { profile: Profile }) {
  const { workExperience, education, resume } = profile;
  const hasEducation = Boolean(education || resume);
  if (workExperience.length === 0 && !hasEducation) return null;

  return (
    <>
      <Divider />
      <Grid component="section" container spacing={{ xs: 6, md: 8 }} columns={12}>
        {workExperience.length > 0 && (
          <Grid size={{ xs: 12, md: hasEducation ? 6 : 12 }}>
            <Typography variant="h2" gutterBottom>
              Work experience
            </Typography>
            {/* A CSS grid filled column by column, so the order reads top to
                bottom, while every row shares one height, so items side by
                side always line up at the top. One column on phones. */}
            <Box
              sx={{
                mt: 4,
                display: 'grid',
                gap: 4,
                gridTemplateColumns: { xs: '1fr', sm: `repeat(${COLUMNS}, 1fr)` },
                gridTemplateRows: {
                  sm: `repeat(${Math.ceil(workExperience.length / COLUMNS)}, auto)`,
                },
                gridAutoFlow: { sm: 'column' },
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
          <Grid size={{ xs: 12, md: workExperience.length > 0 ? 6 : 12 }}>
            <Typography variant="h2" gutterBottom>
              Education
            </Typography>
            <Box sx={{ mt: 4 }}>
              {education && (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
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
              )}
              {resume && (
                <Button
                  variant="outlined"
                  // ?dl= makes Sanity's file server send it as a download.
                  href={`${resume.url}?dl=${encodeURIComponent(resume.filename ?? 'resume.pdf')}`}
                  sx={{ mt: education ? 4 : 0, whiteSpace: 'nowrap' }}
                >
                  Download Résumé ({fileSize(resume.size)}PDF)
                </Button>
              )}
            </Box>
          </Grid>
        )}
      </Grid>
    </>
  );
}
