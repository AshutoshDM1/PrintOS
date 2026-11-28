import type { BlogDTO } from '@/services/Blogs/blog.type';
import { Breadcrumb } from '@/shared/Breadcrumb/Breadcrumb';
import { Section } from '@/shared/Section/Section';
import { cn } from '@/lib/utils';
import { TableOfContents, type TocItem } from './TableOfContents';
import { BlogHeading } from './components/BlogHeading';

interface SingleBlogProps {
  blog: BlogDTO;
}

type ContentBlock =
  { type: 'heading'; id: string; text: string; level: 2 | 3 } | { type: 'paragraph'; text: string };

function formatPublishedDate(isoDate: string | null): string {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

function estimateReadingTime(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

function slugifyHeading(text: string, index: number): string {
  const base = text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
  return base ? `${base}-${index}` : `section-${index}`;
}

function parseContent(content: string): { blocks: ContentBlock[]; toc: TocItem[] } {
  const lines = content.split(/\r?\n/);
  const blocks: ContentBlock[] = [];
  const toc: TocItem[] = [];
  let paragraphBuffer: string[] = [];

  const flushParagraph = () => {
    const text = paragraphBuffer.join('\n').trim();
    if (text) {
      blocks.push({ type: 'paragraph', text });
    }
    paragraphBuffer = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    const h2Match = line.match(/^##\s+(.+)$/);
    const h3Match = line.match(/^###\s+(.+)$/);

    if (h2Match) {
      flushParagraph();
      const text = h2Match[1].trim();
      const id = slugifyHeading(text, toc.length + 1);
      blocks.push({ type: 'heading', id, text, level: 2 });
      toc.push({ id, text, level: 2 });
    } else if (h3Match) {
      flushParagraph();
      const text = h3Match[1].trim();
      const id = slugifyHeading(text, toc.length + 1);
      blocks.push({ type: 'heading', id, text, level: 3 });
      toc.push({ id, text, level: 3 });
    } else if (line === '') {
      flushParagraph();
    } else {
      paragraphBuffer.push(rawLine);
    }
  }

  flushParagraph();
  return { blocks, toc };
}

export function SingleBlog({ blog }: SingleBlogProps) {
  const { blocks, toc } = parseContent(blog.content ?? '');
  const readingTime = estimateReadingTime(blog.content ?? '');

  return (
    <Section className="py-6">
      <Breadcrumb
        items={[
          { label: 'Home', href: '/' },
          { label: 'Blogs', href: '/blogs' },
          { label: blog.title },
        ]}
      />

      <header className="mt-6 space-y-4">
        <BlogHeading title={blog.title} description={blog.summary || undefined} />
        <div className="flex justify-between">
          {blog.tags.length > 0 ? (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {blog.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md bg-muted px-2.5 py-0.5 text-xs text-muted-foreground"
                >
                  {tag}
                </span>
              ))}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span className="rounded-full border border-border/70 px-2.5 py-0.5 font-medium text-foreground/80">
              {blog.category || 'General'}
            </span>
            <span className="tabular-nums">
              {formatPublishedDate(blog.publishedAt ?? blog.createdAt)}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{readingTime} min read</span>
          </div>
        </div>
      </header>

      {blog.coverImage ? (
        <div className="mt-10 overflow-hidden rounded-2xl border border-border/10 bg-muted">
          <img
            src={blog.coverImage}
            alt={blog.title}
            className="aspect-video w-full object-top object-cover"
          />
        </div>
      ) : null}

      <div
        className={cn(
          'mt-12',
          toc.length > 0 && 'lg:grid lg:grid-cols-[minmax(0,1fr)_240px] lg:gap-14',
        )}
      >
        <TableOfContents items={toc} variant="mobile" />

        <article className="min-w-0 max-w-3xl space-y-6 text-base leading-8 text-foreground/90">
          {blocks.map((block, idx) => {
            if (block.type === 'heading') {
              if (block.level === 2) {
                return (
                  <h2
                    key={block.id}
                    id={block.id}
                    className="scroll-mt-24 pt-4 font-heading text-2xl font-medium tracking-tight text-foreground"
                  >
                    {block.text}
                  </h2>
                );
              }
              return (
                <h3
                  key={block.id}
                  id={block.id}
                  className="scroll-mt-24 pt-2 font-heading text-xl font-medium tracking-tight text-foreground"
                >
                  {block.text}
                </h3>
              );
            }

            return (
              <p key={idx} className="whitespace-pre-wrap leading-8">
                {block.text}
              </p>
            );
          })}
        </article>

        <TableOfContents items={toc} variant="desktop" />
      </div>
    </Section>
  );
}
