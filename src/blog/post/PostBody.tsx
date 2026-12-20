'use client';

import NextLink from 'next/link';
import { PortableText, type PortableTextComponents } from '@portabletext/react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import ArrowOutwardRoundedIcon from '@mui/icons-material/ArrowOutwardRounded';
import { bodyFont } from '@/shared-theme/themePrimitives';
import { imageUrl } from '@/lib/format';
import { youtubeId } from '@/lib/youtube';
import YouTubePlayer from '../media/YouTubePlayer';
import ImageLink from '../media/ImageLink';
import Reveal from '../Reveal';
import type { PortableTextBlock, Tag } from '@/lib/types';

type ImageBlock = { url?: string; alt?: string; caption?: string; link?: string };
type YouTubeBlock = { url?: string; caption?: string };
type CtaButtonsBlock = { buttons?: { _key: string; label?: string; url?: string }[] };

// Maps Sanity's rich text onto MUI typography.
const baseComponents: PortableTextComponents = {
  block: {
    normal: ({ children }) => (
      <Typography variant="body1" component="p" sx={{ mb: 2.5, lineHeight: 1.75 }}>
        {children}
      </Typography>
    ),
    h2: ({ children }) => (
      <Typography variant="h3" component="h2" sx={{ mt: 6, mb: 2 }}>
        {children}
      </Typography>
    ),
    h3: ({ children }) => (
      <Typography variant="h4" component="h3" sx={{ mt: 5, mb: 2 }}>
        {children}
      </Typography>
    ),
    h4: ({ children }) => (
      <Typography variant="h5" component="h4" sx={{ mt: 4, mb: 1.5 }}>
        {children}
      </Typography>
    ),
    blockquote: ({ children }) => (
      <Box
        component="blockquote"
        sx={{
          mx: 0,
          my: 4,
          pl: 3,
          borderLeft: '3px solid',
          borderColor: 'primary.main',
        }}
      >
        <Typography
          variant="h6"
          component="p"
          sx={{ fontFamily: bodyFont, fontWeight: 400, fontStyle: 'italic' }}
        >
          {children}
        </Typography>
      </Box>
    ),
  },
  list: {
    bullet: ({ children }) => (
      <Box component="ul" sx={{ pl: 3, mb: 2.5 }}>
        {children}
      </Box>
    ),
    number: ({ children }) => (
      <Box component="ol" sx={{ pl: 3, mb: 2.5 }}>
        {children}
      </Box>
    ),
  },
  listItem: ({ children }) => (
    <Typography component="li" variant="body1" sx={{ mb: 1, lineHeight: 1.75 }}>
      {children}
    </Typography>
  ),
  marks: {
    link: ({ value, children }) => {
      const href: string = value?.href ?? '#';
      const external = /^https?:\/\//.test(href);
      return (
        <Link href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
          {children}
        </Link>
      );
    },
    code: ({ children }) => (
      <Box
        component="code"
        sx={{
          px: 0.75,
          py: 0.25,
          borderRadius: 1,
          bgcolor: 'action.hover',
          fontFamily: 'monospace',
          fontSize: '0.9em',
        }}
      >
        {children}
      </Box>
    ),
  },
  types: {
    // A row of buttons, two per row (one per row on phones).
    ctaButtons: ({ value }: { value: CtaButtonsBlock }) => {
      const buttons = (value.buttons ?? []).filter((b) => b.label && b.url);
      if (buttons.length === 0) return null;
      // A single button isn't held to half the width: it's at least as wide
      // as one of a pair would be, and grows to fit a longer label.
      const single = buttons.length === 1;
      return (
        <Box
          sx={
            single
              ? {
                  my: 4,
                  display: 'flex',
                  '& > .MuiButton-root': {
                    flex: '0 1 auto',
                    width: { xs: '100%', sm: 'auto' },
                    minWidth: { sm: 'calc(50% - 8px)' },
                    maxWidth: '100%',
                  },
                }
              : {
                  my: 4,
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                  gap: 2,
                }
          }
        >
          {buttons.map((b) => {
            // Links to other sites open in a new tab; links within this site don't.
            const external = /^(https?:)?\/\//.test(b.url!);
            return (
              <Button
                key={b._key}
                href={b.url!}
                {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                variant="outlined"
                size="large"
                fullWidth={!single}
                endIcon={external ? <ArrowOutwardRoundedIcon /> : <ArrowForwardRoundedIcon />}
              >
                {b.label}
              </Button>
            );
          })}
        </Box>
      );
    },
    youtube: ({ value }: { value: YouTubeBlock }) => {
      const id = youtubeId(value.url);
      if (!id) return null;
      return (
        <Box component="figure" sx={{ mx: 0, my: 4 }}>
          <YouTubePlayer id={id} title={value.caption || 'Video'} />
          {value.caption && (
            <Typography
              component="figcaption"
              variant="caption"
              sx={{ display: 'block', mt: 1, color: 'text.secondary', textAlign: 'center' }}
            >
              {value.caption}
            </Typography>
          )}
        </Box>
      );
    },
    image: ({ value }: { value: ImageBlock }) => {
      const src = imageUrl(value.url ?? null, 1600);
      if (!src) return null;
      return (
        <Box component="figure" sx={{ mx: 0, my: 4 }}>
          <ImageLink href={value.link} label={value.alt}>
            <Box
              component="img"
              src={src}
              alt={value.alt ?? ''}
              loading="lazy"
              sx={{
                width: '100%',
                borderRadius: 2,
                border: '1px solid',
                borderColor: 'divider',
                display: 'block',
              }}
            />
          </ImageLink>
          {value.caption && (
            <Typography
              component="figcaption"
              variant="caption"
              sx={{ display: 'block', mt: 1, color: 'text.secondary', textAlign: 'center' }}
            >
              {value.caption}
            </Typography>
          )}
        </Box>
      );
    },
  },
};

// Each paragraph, heading, list, image, video and button row fades in as it
// comes into view, like the cards on the home page.
type Renderer = (props: never) => React.ReactNode;
function fadeIn(group: object | undefined) {
  if (!group) return undefined;
  return Object.fromEntries(
    Object.entries(group).map(([name, Render]) => [
      name,
      (props: never) => <Reveal>{(Render as Renderer)(props)}</Reveal>,
    ]),
  );
}
const components: PortableTextComponents = {
  ...baseComponents,
  block: fadeIn(baseComponents.block) as PortableTextComponents['block'],
  list: fadeIn(baseComponents.list) as PortableTextComponents['list'],
  types: fadeIn(baseComponents.types) as PortableTextComponents['types'],
};

export default function PostBody({ body, tags }: { body: PortableTextBlock[]; tags: Tag[] }) {
  return (
    <Box component="article" sx={{ maxWidth: 720, width: '100%', mx: 'auto' }}>
      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
      <PortableText value={body as any} components={components} />
      {tags.length > 0 && (
        <Reveal>
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 1,
              alignItems: 'center',
              mt: 6,
              pt: 3,
              borderTop: '1px solid',
              borderColor: 'divider',
            }}
          >
            <Typography variant="body2" sx={{ fontWeight: 'medium', mr: 1 }}>
              Tags
            </Typography>
            {tags.map((tag) => (
              <Chip
                key={tag.id}
                component={NextLink}
                href={`/tag/${tag.slug}`}
                clickable
                size="small"
                variant="outlined"
                label={`#${tag.title}`}
              />
            ))}
          </Box>
        </Reveal>
      )}
    </Box>
  );
}
