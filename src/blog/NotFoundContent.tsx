'use client';

import NextLink from 'next/link';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

export default function NotFoundContent() {
  return (
    <Box sx={{ textAlign: 'center', py: 8 }}>
      <Typography variant="h1" gutterBottom>
        Page not found
      </Typography>
      <Typography sx={{ color: 'text.secondary', mb: 4 }}>
        This post may have been moved or unpublished.
      </Typography>
      <Button component={NextLink} href="/" variant="contained">
        Back to the blog
      </Button>
    </Box>
  );
}
