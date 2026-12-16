'use client';

import * as React from 'react';
import Container from '@mui/material/Container';
import CssBaseline from '@mui/material/CssBaseline';
import GlobalStyles from '@mui/material/GlobalStyles';
import { categoryTransitionStyles } from './categoryTransition';
import { revealStyles } from './Reveal';
import AppTheme from '../shared-theme/AppTheme';
import Footer from './components/Footer';
import SiteHeader from './components/SiteHeader';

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
      <GlobalStyles styles={categoryTransitionStyles} />
      <GlobalStyles styles={revealStyles} />
      {/* Without JavaScript nothing would fade in, so just show everything. */}
      <noscript>
        <style>{'[data-reveal]{opacity:1!important;transform:none!important}'}</style>
      </noscript>
      <Container
        maxWidth="lg"
        component="main"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          mt: { xs: 3, md: 4 },
          mb: { xs: 4, md: 6 },
          gap: 4,
        }}
      >
        <SiteHeader />
        {children}
      </Container>
      <Footer year={year} />
    </AppTheme>
  );
}
