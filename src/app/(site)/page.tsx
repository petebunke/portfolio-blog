import Blog from '@/blog/Blog';
import Resume from '@/blog/Resume';
import { getAllPosts, getCategories, getProfile } from '@/lib/posts';
import { site } from '@/lib/site';

export default async function HomePage() {
  const [posts, categories, profile] = await Promise.all([
    getAllPosts(),
    getCategories(),
    getProfile(),
  ]);
  return (
    <>
      <Blog
        posts={posts}
        categories={categories}
        heading={site.heading}
        description={site.description}
        activeCategory="all"
      />
      <Resume profile={profile} />
    </>
  );
}
