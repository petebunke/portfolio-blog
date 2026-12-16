'use client';

import * as React from 'react';
import Container from '@mui/material/Container';
import CssBaseline from '@mui/material/CssBaseline';
import AppTheme from '../shared-theme/AppTheme';
import Footer from './components/Footer';

/** The template's page frame: theme, main column and footer. */
export default function BlogLayout({
  children,
  year,
}: {
  children: React.ReactNode;
  year: number;
}) {
  return (
    <AppTheme>
      <CssBaseline enableColorScheme />
      <Container
        maxWidth="lg"
        component="main"
        sx={{ display: 'flex', flexDirection: 'column', mt: { xs: 6, md: 10 }, mb: { xs: 4, md: 6 }, gap: 4 }}
      >
        {children}
      </Container>
      <Footer year={year} />
    </AppTheme>
  );
}
