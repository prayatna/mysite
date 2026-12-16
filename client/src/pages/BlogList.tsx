import { useQuery } from "@tanstack/react-query";
import { getBlogPosts } from "@/lib/blog";
import BlogRow from "@/components/BlogRow";

export default function BlogList() {
  const { data: blogPosts = [], isLoading } = useQuery({
    queryKey: ["blog-posts"],
    queryFn: getBlogPosts,
  });

  return (
    <main className="page" aria-busy={isLoading}>
      <div className="wrap">
        <div className="section-head">
          <h1 className="section-title">Blog Posts</h1>
          <p>
            Insights about software development, technology trends, and lessons
            learned from building applications.
          </p>
        </div>

        {isLoading ? (
          <div className="post-list" aria-hidden="true">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="skeleton-row">
                <span style={{ width: "28%", marginBottom: 14 }} />
                <span style={{ width: "72%", height: 28, marginBottom: 12 }} />
                <span style={{ width: "90%" }} />
              </div>
            ))}
          </div>
        ) : (
          <div className="post-list">
            {blogPosts.map((post) => (
              <BlogRow key={post.slug} post={post} heading="h2" />
            ))}
          </div>
        )}

        {!isLoading && blogPosts.length === 0 && (
          <div className="empty-state" data-testid="no-blog-posts">
            <p>No blog posts found.</p>
          </div>
        )}
      </div>
    </main>
  );
}
