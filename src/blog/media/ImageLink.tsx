import Box from '@mui/material/Box';

/**
 * Wraps an image in a link when one is set; otherwise shows it as-is.
 * Links to other sites open in a new tab; links within this site don't.
 */
export default function ImageLink({
  href,
  label,
  children,
}: {
  href?: string | null;
  /** Read out by screen readers, e.g. the image's alt text. */
  label?: string;
  children: React.ReactNode;
}) {
  if (!href) return <>{children}</>;
  const external = /^(https?:)?\/\//.test(href);
  return (
    <Box
      component="a"
      href={href}
      aria-label={label || undefined}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      sx={{
        display: 'block',
        borderRadius: 2,
        '& img': { transition: 'opacity 0.2s' },
        '&:hover img': { opacity: 0.9 },
        '&:focus-visible': { outline: '3px solid', outlineColor: 'primary.main', outlineOffset: 2 },
      }}
    >
      {children}
    </Box>
  );
}
