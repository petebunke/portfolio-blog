import Box from '@mui/material/Box';

/**
 * The YouTube-style play button: a dark rounded rectangle with a white
 * triangle. It turns red when its parent (with class "play-host") is hovered.
 */
export default function PlayBadge({ small = false }: { small?: boolean }) {
  return (
    <Box
      className="play"
      aria-hidden
      sx={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: small ? 56 : { xs: 56, md: 72 },
        height: small ? 40 : { xs: 40, md: 50 },
        borderRadius: small ? '12px' : { xs: '12px', md: '14px' },
        bgcolor: 'rgba(23, 23, 23, 0.8)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'background-color 0.2s',
        pointerEvents: 'none',
      }}
    >
      <Box
        component="svg"
        viewBox="0 0 24 24"
        sx={{
          width: small ? 22 : { xs: 22, md: 28 },
          height: small ? 22 : { xs: 22, md: 28 },
          fill: '#fff',
        }}
      >
        <path d="M8 5v14l11-7z" />
      </Box>
    </Box>
  );
}
