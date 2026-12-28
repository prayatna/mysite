import { useRoute, Link } from "wouter";
import { ArrowLeft, LinkIcon, User } from "lucide-react";
import { Linkedin, Twitter } from "@/components/BrandIcons";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { getBlogPost } from "@/lib/blog";
import BlogPost from "@/components/BlogPost";
import { useToast } from "@/hooks/use-toast";

export default function BlogPostPage() {
  const [, params] = useRoute("/blog/:slug");
  const slug = params?.slug || "";
  const { toast } = useToast();

  const {
    data: post,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["blog-post", slug],
    queryFn: () => getBlogPost(slug),
    enabled: !!slug,
  });

  const handleShare = (platform: string) => {
    const url = window.location.href;
    const title = post?.title || "Blog Post";

    let shareUrl = "";
    switch (platform) {
      case "twitter":
        shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
          title
        )}&url=${encodeURIComponent(url)}`;
        break;
      case "linkedin":
        shareUrl = `https://linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
          url
        )}`;
        break;
      case "copy":
        navigator.clipboard.writeText(url);
        toast({
          title: "Link copied!",
          description: "The blog post URL has been copied to your clipboard.",
        });
        return;
    }

    if (shareUrl) {
      window.open(shareUrl, "_blank", "width=600,height=400");
    }
  };

  if (isLoading) {
    return (
      <main className="post-article" aria-busy="true">
        <nav className="mb-8" aria-label="Blog">
          <Link href="/blog" className="back-link">
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Blog
          </Link>
        </nav>
        <div aria-hidden="true">
          <span className="skeleton-line" style={{ width: "40%", marginBottom: 16 }} />
          <span className="skeleton-line" style={{ width: "88%", height: 42, marginBottom: 12 }} />
          <span className="skeleton-line" style={{ width: "70%", height: 42, marginBottom: 28 }} />
          {[...Array(8)].map((_, i) => (
            <span
              key={i}
              className="skeleton-line"
              style={{ width: i % 4 === 3 ? "62%" : "100%", marginBottom: 10 }}
            />
          ))}
        </div>
      </main>
    );
  }

  if (error || !post) {
    return (
      <main className="post-article">
        <nav aria-label="Blog">
          <Link href="/blog" className="back-link" data-testid="back-to-blog">
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Blog
          </Link>
        </nav>

        <div className="missing" data-testid="blog-post-error">
          <h1>Blog Post Not Found</h1>
          <p>The blog post you're looking for doesn't exist.</p>
          <Button asChild>
            <Link href="/blog">View All Posts</Link>
          </Button>
        </div>
      </main>
    );
  }

  return (
    <main>
      <article className="post-article">
        <nav aria-label="Blog">
          <Link href="/blog" className="back-link" data-testid="back-to-blog">
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Blog
          </Link>
        </nav>

        <header>
          <div className="post-meta">
            <span data-testid="blog-post-date">{post.date}</span>
            <span aria-hidden="true">•</span>
            <span data-testid="blog-post-read-time">{post.readTime}</span>
            <span aria-hidden="true">•</span>
            <span data-testid="blog-post-author">Prayatna Bhattarai</span>
          </div>

          <h1 className="post-title" data-testid="blog-post-title">
            {post.title}
          </h1>

          <ul className="tags">
            {post.tags.map((tag) => (
              <li
                key={tag}
                data-testid={`blog-post-tag-${tag
                  .toLowerCase()
                  .replace(" ", "-")}`}
              >
                {tag}
              </li>
            ))}
          </ul>
        </header>

        <div data-testid="blog-post-content">
          <BlogPost content={post.content} />
        </div>

        <footer className="post-foot">
          <div className="byline">
            <div className="byline-mark">
              <User aria-hidden="true" />
            </div>
            <div>
              <p className="byline-name" data-testid="author-name">
                Prayatna Bhattarai
              </p>
              <p className="byline-role" data-testid="author-title">
                Software Engineer
              </p>
            </div>
          </div>

          <div className="share-row">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => handleShare("twitter")}
              aria-label="Share on Twitter"
              data-testid="share-twitter"
            >
              <Twitter aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => handleShare("linkedin")}
              aria-label="Share on LinkedIn"
              data-testid="share-linkedin"
            >
              <Linkedin aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => handleShare("copy")}
              aria-label="Copy link"
              data-testid="share-copy"
            >
              <LinkIcon aria-hidden="true" />
            </Button>
          </div>
        </footer>
      </article>
    </main>
  );
}
