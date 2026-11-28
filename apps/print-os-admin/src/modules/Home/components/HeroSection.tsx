import { ArrowRight01Icon, DashboardSquare01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Link } from 'react-router';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function HeroSection() {
  return (
    <section className="relative overflow-hidden px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-3xl text-center">
        <Badge variant="secondary" className="mb-6 px-3 py-1 text-xs">
          Opnix Labs CRM
        </Badge>

        <h1 className="font-heading text-4xl font-semibold tracking-tight text-foreground sm:text-6xl">
          Manage content and customer profiles in one focused workspace.
        </h1>

        <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          Keep editorial posts, team profiles, and operational updates organized with fast
          navigation and a clean modular dashboard.
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Link to="/dashboard" className={cn(buttonVariants({ variant: 'default', size: 'lg' }))}>
            <HugeiconsIcon icon={DashboardSquare01Icon} data-icon="inline-start" />
            Go to Dashboard
          </Link>
          <Link
            to="/dashboard/blogs"
            className={cn(buttonVariants({ variant: 'outline', size: 'lg' }))}
          >
            Browse Blogs
            <HugeiconsIcon icon={ArrowRight01Icon} data-icon="inline-end" />
          </Link>
        </div>
      </div>
    </section>
  );
}
