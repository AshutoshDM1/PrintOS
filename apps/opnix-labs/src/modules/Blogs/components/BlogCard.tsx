import Link from 'next/link';
import type { BlogDTO } from '@/services/Blogs/blog.type';

function formatPublishedDate(isoDate: string | null): string {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export interface BlogCardProps {
  blog: BlogDTO;
}

export function BlogCard({ blog }: BlogCardProps) {
  return (
    <Link
      href={`/blogs/${blog.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-border/60 hover:border-border hover:-bg-card bg-card/40 "
    >
      {blog.coverImage ? (
        <div className="aspect-16/10 w-full overflow-hidden bg-muted">
          <img src={blog.coverImage} alt={blog.title} className="h-full w-full object-cover " />
        </div>
      ) : null}

      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="font-medium text-foreground/80">{blog.category || 'General'}</span>
            <span className="tabular-nums">
              {formatPublishedDate(blog.publishedAt ?? blog.createdAt)}
            </span>
          </div>

          <h2 className="font-heading text-lg font-medium leading-snug text-foreground group-hover:underline">
            {blog.title}
          </h2>

          {blog.summary ? (
            <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
              {blog.summary}
            </p>
          ) : null}
        </div>

        {blog.tags.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {blog.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-muted px-2 py-0.5 text-[11px] text-muted-foreground"
              >
                {tag}
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </Link>
  );
}
