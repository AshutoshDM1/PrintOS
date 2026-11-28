import type { BlogDTO } from '@/services/Blogs/blog.type';
import { Section } from '@/shared/Section/Section';
import { BlogsGrid } from './BlogsGrid';
import { BlogHeading } from './components/BlogHeading';

interface BlogsProps {
  initialItems: BlogDTO[];
}

export function Blogs({ initialItems }: BlogsProps) {
  return (
    <Section className="py-6">
      <BlogHeading eyebrow="Opnix Labs Journal" title="Engineering, Design & Architecture" />

      <BlogsGrid initialItems={initialItems} />
    </Section>
  );
}
