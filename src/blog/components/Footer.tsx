'use client';

import * as React from 'react';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import EmailRoundedIcon from '@mui/icons-material/EmailRounded';
import GitHubIcon from '@mui/icons-material/GitHub';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import YouTubeIcon from '@mui/icons-material/YouTube';
import Reveal from '../Reveal';

const socialLinks = [
  {
    label: 'Email',
    href: 'mailto:petebunke@gmail.com?subject=PeteBunke.com%20Inquiry',
    icon: <EmailRoundedIcon />,
  },
  { label: 'GitHub', href: 'https://github.com/petebunke', icon: <GitHubIcon /> },
  { label: 'YouTube', href: 'https://www.youtube.com/user/petebunke', icon: <YouTubeIcon /> },
  { label: 'LinkedIn', href: 'https://lnkd.in/4ND_EJ', icon: <LinkedInIcon /> },
];

// `year` is passed in from the layout (rendering `new Date()` here would stop
// Next.js from prerendering the page).
export default function Footer({ year }: { year: number }) {
  return (
    <React.Fragment>
      <Divider />
      <Container sx={{ py: { xs: 6, sm: 8 } }}>
        <Reveal
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            gap: 3,
            justifyContent: 'space-between',
            alignItems: { xs: 'flex-start', sm: 'center' },
          }}
        >
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            © Pete Bunke, {year}. All rights reserved.
          </Typography>
          <Stack direction="row" spacing={1} useFlexGap sx={{ color: 'text.secondary' }}>
            {socialLinks.map((link) => (
              <IconButton
                key={link.label}
                color="inherit"
                size="small"
                href={link.href}
                // Email opens the mail app; the other links open in a new tab.
                {...(link.href.startsWith('mailto:')
                  ? {}
                  : { target: '_blank', rel: 'noopener noreferrer' })}
                aria-label={link.label}
              >
                {link.icon}
              </IconButton>
            ))}
          </Stack>
        </Reveal>
      </Container>
    </React.Fragment>
  );
}
