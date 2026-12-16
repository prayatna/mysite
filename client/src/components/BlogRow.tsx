import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import type { BlogPost } from "@/lib/blog";

type RowPost = Pick<
  BlogPost,
  "slug" | "title" | "excerpt" | "date" | "readTime" | "tags"
>;

function tagId(tag: string, slug: string) {
  return `blog-tag-${tag.toLowerCase().replace(" ", "-")}-${slug}`;
}

export default function BlogRow({
  post,
  heading = "h3",
}: {
  post: RowPost;
  heading?: "h2" | "h3";
}) {
  const Title = heading;

  return (
    <article className="post-row" data-testid={`blog-card-${post.slug}`}>
      <div className="when">
        <span className="when-date" data-testid={`blog-date-${post.slug}`}>
          {post.date}
        </span>
        <span className="when-sep" aria-hidden="true">
          •
        </span>
        <span className="when-read" data-testid={`blog-read-time-${post.slug}`}>
          {post.readTime}
        </span>
      </div>
      <div>
        <Title className="post-row-title">
          <Link
            href={`/blog/${post.slug}`}
            data-testid={`blog-title-link-${post.slug}`}
          >
            {post.title}
          </Link>
        </Title>
        <p className="excerpt" data-testid={`blog-excerpt-${post.slug}`}>
          {post.excerpt}
        </p>
        <ul className="tags">
          {post.tags.map((tag) => (
            <li key={tag} data-testid={tagId(tag, post.slug)}>
              {tag}
            </li>
          ))}
        </ul>
      </div>
      <Link
        href={`/blog/${post.slug}`}
        className="more"
        data-testid={`blog-read-more-${post.slug}`}
      >
        Read More <ArrowRight aria-hidden="true" />
      </Link>
    </article>
  );
}
