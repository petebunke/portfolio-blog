import '@fontsource/lato/400.css';
import '@fontsource/lato/400-italic.css';
import '@fontsource/lato/700.css';
// 404 for URLs that don't match any route at all.
import { AppRouterCacheProvider } from '@mui/material-nextjs/v16-appRouter';
import InitColorSchemeScript from '@mui/material/InitColorSchemeScript';
import BlogLayout from '@/blog/BlogLayout';
import NotFoundContent from '@/blog/NotFoundContent';
import { currentYear } from '@/lib/year';

export default async function NotFound() {
  return (
    <>
      <InitColorSchemeScript
        attribute="data-mui-color-scheme"
        defaultMode="light"
        modeStorageKey="pb-mode"
        colorSchemeStorageKey="pb-color-scheme"
      />
      <AppRouterCacheProvider>
        <BlogLayout year={await currentYear()}>
          <NotFoundContent />
        </BlogLayout>
      </AppRouterCacheProvider>
    </>
  );
}
