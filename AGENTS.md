# Project agent memory

This file is the project's committed home for project-intrinsic agent knowledge: build, test, release, architecture, and sharp-edge notes that should travel with the code.

## Commands
- `npm run dev` — start the local Vite dev server (`vite`).
- `npm run check` — TypeScript type-check (`tsc`).
- `npm run build` — production build (`vite build` → `dist/public`).
- `npm run start` — serve that build (`vite preview`). There is no Express server.
- Node `>=20.19.0` (see `engines`). CI and `scripts/guards/*.mjs` run on every push.

## Blog system
The blog is a static, file-driven system served from `client/public/blog/`:

- **Manifest:** `client/public/blog/index.json` — a JSON array of post metadata. Each entry:
  `{ "slug", "title", "excerpt", "date", "readTime", "tags": [...], "author" }`.
  `date` is human-readable (e.g. `"October 23, 2020"`); `readTime` like `"3 min read"`.
  Posts are listed newest-first.
- **Bodies:** one markdown file per post at `client/public/blog/<slug>.md`, containing
  only the post body (NO YAML frontmatter — all metadata lives in `index.json`).
- **Loading:** `client/src/lib/blog.ts` — `getBlogPosts()` reads `index.json`;
  `getBlogPost(slug)` merges the manifest entry with the `<slug>.md` body.
- **Routes:** `/blog` (`BlogList`) and `/blog/:slug` (`BlogPostPage`) in `client/src/App.tsx`.
- **Home preview:** `client/src/pages/Home.tsx` also calls `getBlogPosts()` (via
  react-query) and shows the latest 3 posts (`slice(0, 3)`, index.json is newest-first)
  in the "Latest Blog Posts" section and footer "Recent Posts", as a text list
  (date, title, excerpt, tags). There are no gradient cards or per-post icons.

### Adding a post
1. Add a `<slug>.md` file with the body under `client/public/blog/`.
2. Add a matching entry to `index.json` (keep it newest-first; slug must be unique).

### Rendering
`client/src/components/BlogPost.tsx` renders bodies with **react-markdown** +
`remark-gfm` (tables, strikethrough, task lists, autolinks) + `rehypeHighlightPosts`
from `client/src/lib/highlight.ts` (highlight.js grammars for the languages the
posts actually fence). Syntax colors are the custom light/dark rules in
`client/src/index.css` under `.blog-content`. Do not import a highlight.js theme
stylesheet.
Do not switch this back to `rehype-highlight`: that import pulls lowlight's whole
common grammar set into the client bundle. `scripts/guards/highlight-languages.mjs` fails if it returns.
Links get `target="_blank" rel="noopener noreferrer"`. Blog typography lives under the
`.blog-content` CSS block in `client/src/index.css` (headings incl. `h4`, `pre`/`code`,
tables, images, links). The container keeps `data-testid="markdown-content"`.
Do NOT reintroduce the old hand-rolled parser — a real markdown library is required for
correct code fences, `####` headings, multiple lists, tables, and images.

### Sharp edge: dev.to source markdown
Posts were migrated from dev.to. dev.to's `body_markdown` sometimes emits ATX headings
with no space after the `#`s (e.g. `####message-preview.component.ts`), which is not a
valid heading and renders as literal text. `scripts/guards/blog-content.mjs` fails on
that, and also when `index.json` is not newest-first, a slug has no markdown file (or
the reverse), or a body starts with YAML frontmatter. Fix the content; do not weaken
the guard.
