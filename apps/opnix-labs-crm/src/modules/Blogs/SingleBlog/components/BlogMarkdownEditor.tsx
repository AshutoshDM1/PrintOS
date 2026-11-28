import { useState } from 'react';
import { AnimatedTabs, type TabItem } from '@/components/easy-ui/animated-tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';
import type { BlogContentFormat } from '@/modules/Blogs/types/blog.types';
import { BlogCoverBanner } from './BlogCoverBanner';
import { MarkdownPreview } from './MarkdownPreview';
import { ReactCodePreview } from './ReactCodePreview';

interface BlogMarkdownEditorProps {
  value: string;
  coverImage: string;
  contentFormat: BlogContentFormat;
  onChange: (value: string) => void;
  onCoverImageChange: (nextUrl: string) => void;
  onContentFormatChange: (format: BlogContentFormat) => void;
}

type EditorMode = 'write' | 'preview';

const FORMAT_TABS: TabItem[] = [
  { id: 'markdown', label: 'Markdown' },
  { id: 'react', label: 'React + Tailwind' },
];

const MODE_TABS: TabItem[] = [
  { id: 'write', label: 'Write' },
  { id: 'preview', label: 'Preview' },
];

const REACT_MOCK_CODE = `export default function BlogPost() {
  return (
    <article className="mx-auto max-w-2xl space-y-6">
      <header className="space-y-3">
        <span className="inline-flex items-center rounded-full bg-blue-500/15 px-3 py-1 text-xs font-medium text-blue-500">
          Engineering
        </span>
        <h1 className="text-3xl font-bold tracking-tight">
          Building Interactive Articles with React & Tailwind
        </h1>
        <p className="text-sm leading-relaxed opacity-75">
          Use any Tailwind CSS utility classes and React state directly inside your blog content.
        </p>
      </header>

      <div className="rounded-2xl border border-zinc-500/20 bg-zinc-500/5 p-5">
        <h2 className="text-base font-semibold">Key Highlights</h2>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm opacity-80">
          <li>Full Tailwind v4 utility support</li>
          <li>Live sandboxed React component preview</li>
          <li>Zero-config responsive layouts</li>
        </ul>
      </div>
    </article>
  );
}`;

const MARKDOWN_MOCK_CODE = `# Article Title

Write your blog post in Markdown...

## Section Heading

- Key point one
- Key point two
`;

export function BlogMarkdownEditor({
  value,
  coverImage,
  contentFormat,
  onChange,
  onCoverImageChange,
  onContentFormatChange,
}: BlogMarkdownEditorProps) {
  const [mode, setMode] = useState<EditorMode>('write');

  const trimmed = value.trim();
  const wordCount = trimmed ? trimmed.split(/\s+/).length : 0;
  const lineCount = value ? value.split('\n').length : 0;

  function handleFormatChange(nextFormat: BlogContentFormat) {
    if (nextFormat === contentFormat) return;
    onContentFormatChange(nextFormat);
    onChange(nextFormat === 'react' ? REACT_MOCK_CODE : MARKDOWN_MOCK_CODE);
  }

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-xs transition-all duration-150">
      <BlogCoverBanner coverImage={coverImage} onChange={onCoverImageChange} />

      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-muted/30 px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <AnimatedTabs
            tabs={FORMAT_TABS}
            activeTab={contentFormat}
            onChange={(tabId) => handleFormatChange(tabId as BlogContentFormat)}
            renderContent={false}
            layoutId="blog-editor-format-tabs"
          />

          <AnimatedTabs
            tabs={MODE_TABS}
            activeTab={mode}
            onChange={(tabId) => setMode(tabId as EditorMode)}
            renderContent={false}
            layoutId="blog-editor-mode-tabs"
          />
        </div>

        <span className="text-xs tabular-nums text-muted-foreground">
          {wordCount} {wordCount === 1 ? 'word' : 'words'} · {lineCount}{' '}
          {lineCount === 1 ? 'line' : 'lines'}
        </span>
      </div>

      {mode === 'write' ? (
        <Textarea
          aria-label={contentFormat === 'react' ? 'React + Tailwind Content' : 'Markdown Content'}
          rows={22}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={
            contentFormat === 'react'
              ? REACT_MOCK_CODE
              : '# Heading\n\nWrite your blog post in Markdown...'
          }
          className="min-h-0 flex-1 resize-none rounded-none border-none bg-transparent p-5 text-sm leading-relaxed shadow-none ring-0 focus-visible:border-none focus-visible:ring-0 focus-visible:ring-offset-0 font-mono "
        />
      ) : (
        <ScrollArea className="min-h-0 flex-1">
          {contentFormat === 'react' ? (
            <ReactCodePreview code={value} />
          ) : (
            <MarkdownPreview content={value} />
          )}
        </ScrollArea>
      )}
    </div>
  );
}
