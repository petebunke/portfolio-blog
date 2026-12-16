'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import type { Profile, WorkExperience } from '@/lib/types';

const COLUMNS = 3;

/** Split jobs into columns, filled top to bottom: first third in column 1, etc. */
function toColumns(jobs: WorkExperience[]) {
  const perColumn = Math.ceil(jobs.length / COLUMNS);
  return Array.from({ length: COLUMNS }, (_, i) =>
    jobs.slice(i * perColumn, (i + 1) * perColumn),
  ).filter((column) => column.length > 0);
}

function fileSize(bytes: number | null) {
  return bytes ? `${Math.round(bytes / 1000)} kB ` : '';
}

/** "Work experience" and "Education" sections, styled like "Related work". */
export default function Resume({ profile }: { profile: Profile }) {
  const { workExperience, education, resume } = profile;

  return (
    <>
      {workExperience.length > 0 && (
        <>
          <Divider />
          <section>
            <Typography variant="h2" gutterBottom>
              Work experience
            </Typography>
            <Grid container spacing={{ xs: 4, md: 8 }} columns={12} sx={{ my: 4 }}>
              {toColumns(workExperience).map((column, i) => (
                <Grid key={i} size={{ xs: 12, md: 4 }}>
                  <Stack spacing={4}>
                    {column.map((job, j) => (
                      <Box
                        key={j}
                        sx={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 1,
                        }}
                      >
                        <Typography variant="h6" component="h3">
                          {job.company}
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                          {job.role}
                        </Typography>
                        <Typography variant="caption">{job.dates}</Typography>
                      </Box>
                    ))}
                  </Stack>
                </Grid>
              ))}
            </Grid>
          </section>
        </>
      )}

      {(education || resume) && (
        <>
          <Divider />
          <section>
            <Typography variant="h2" gutterBottom>
              Education
            </Typography>
            <Grid container spacing={{ xs: 4, md: 8 }} columns={12} sx={{ mt: 4 }}>
              <Grid size={{ xs: 12, md: 6 }}>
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
                    size="large"
                    // ?dl= makes Sanity's file server send it as a download.
                    href={`${resume.url}?dl=${encodeURIComponent(resume.filename ?? 'resume.pdf')}`}
                    startIcon={<DownloadRoundedIcon />}
                    sx={{
                      mt: education ? 4 : 0,
                      width: { xs: '100%', sm: 'auto' },
                    }}
                  >
                    Download Résumé ({fileSize(resume.size)}PDF)
                  </Button>
                )}
              </Grid>
            </Grid>
          </section>
        </>
      )}
    </>
  );
}
