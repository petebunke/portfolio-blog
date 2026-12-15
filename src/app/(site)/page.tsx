import Blog from '@/blog/Blog';
import { getAllPosts, getCategories } from '@/lib/posts';
import { site } from '@/lib/site';

export default async function HomePage() {
  const [posts, categories] = await Promise.all([getAllPosts(), getCategories()]);
  return (
    <Blog
      posts={posts}
      categories={categories}
      heading={site.heading}
      description={site.description}
      activeCategory="all"
    />
  );
}
