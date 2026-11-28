'use client';

import { useMemo, useState } from 'react';
import type { BlogDTO } from '@/services/Blogs/blog.type';
import { BlogCard } from './components/BlogCard';

export function BlogsGrid({ initialItems }: { initialItems: BlogDTO[] }) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(initialItems.map((item) => item.category || 'General')));
    return ['All', ...unique];
  }, [initialItems]);

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    return initialItems.filter((item) => {
      const matchesCategory =
        selectedCategory === 'All' || (item.category || 'General') === selectedCategory;
      const matchesSearch =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.summary.toLowerCase().includes(query) ||
        (item.category || '').toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [initialItems, selectedCategory, search]);

  return (
    <>
      <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border-foreground bg-foreground text-background'
                    : 'border-border/70 bg-transparent text-muted-foreground hover:border-foreground/40 hover:text-foreground'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search articles..."
          aria-label="Search articles"
          className="h-10 w-full rounded-xl border border-border/70 bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-foreground/50 focus:outline-none sm:w-64"
        />
      </div>

      {filteredItems.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-border/60 bg-card/40 p-10 text-center">
          <p className="text-sm text-muted-foreground">No published articles match your filter.</p>
        </div>
      ) : (
        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((blog) => (
            <BlogCard key={blog.id} blog={blog} />
          ))}
        </div>
      )}
    </>
  );
}
