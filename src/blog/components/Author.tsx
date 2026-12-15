'use client';

import Avatar from '@mui/material/Avatar';
import AvatarGroup from '@mui/material/AvatarGroup';
import Box from '@mui/material/Box';
import type { SxProps, Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import { formatDate, imageUrl } from '@/lib/format';
import type { Author as AuthorType } from '@/lib/types';

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

/** Avatars, author names and the publish date, as shown under each post. */
export default function Author({
  authors,
  date,
  readingMinutes,
  sx,
}: {
  authors: AuthorType[];
  date: string;
  readingMinutes?: number;
  sx?: SxProps<Theme>;
}) {
  return (
    <Box
      sx={[
        {
          display: 'flex',
          flexDirection: 'row',
          gap: 2,
          alignItems: 'center',
          justifyContent: 'space-between',
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <Box sx={{ display: 'flex', flexDirection: 'row', gap: 1, alignItems: 'center' }}>
        {authors.length > 0 && (
          <AvatarGroup max={3}>
            {authors.map((author) => (
              <Avatar
                key={author.id}
                alt={author.name}
                src={imageUrl(author.avatarUrl, 96) ?? undefined}
                sx={{ width: 24, height: 24, fontSize: '0.625rem' }}
              >
                {initials(author.name)}
              </Avatar>
            ))}
          </AvatarGroup>
        )}
        <Typography variant="caption">
          {authors.map((author) => author.name).join(', ')}
        </Typography>
      </Box>
      <Typography variant="caption" sx={{ whiteSpace: 'nowrap' }}>
        {formatDate(date)}
        {readingMinutes ? ` · ${readingMinutes} min read` : null}
      </Typography>
    </Box>
  );
}
