'use client';

import * as React from 'react';
import Container from '@mui/material/Container';
import CssBaseline from '@mui/material/CssBaseline';
import AppTheme from '../shared-theme/AppTheme';
import AppAppBar from './components/AppAppBar';
import Footer from './components/Footer';

/** The template's page frame: theme, top bar, main column and footer. */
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
      <AppAppBar />
      <Container
        maxWidth="lg"
        component="main"
        sx={{ display: 'flex', flexDirection: 'column', my: 16, gap: 4 }}
      >
        {children}
      </Container>
      <Footer year={year} />
    </AppTheme>
  );
}
