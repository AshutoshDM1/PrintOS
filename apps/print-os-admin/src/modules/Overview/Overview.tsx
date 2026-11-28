import { ArrowRight01Icon, Briefcase01Icon, Mail01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Link } from 'react-router';
import { DonutChart } from '@/components/easy-ui/donut-chart';
import { InteractiveAreaChart } from '@/components/easy-ui/interactive-area-chart';
import { StatCard } from '@/components/easy-ui/stat-card';
import { TrafficCard } from '@/components/easy-ui/traffic-card';
import { buttonVariants } from '@/components/ui/button';
import { ChartCard } from '@/lib/chart-primitives';
import { cn } from '@/lib/utils';
import { showComingSoonToast } from '@/modules/Dashboard/components/sidebar-config';
import { Heading, PageMeta } from '@/shared';
import {
  STUDIO_KPI_CARDS,
  STUDIO_LEAD_SOURCES,
  STUDIO_REVENUE_SERIES,
  STUDIO_TRAFFIC_CHANNELS,
  STUDIO_TRAFFIC_RANGES,
} from './overview-data';

export function Overview() {
  return (
    <section className="w-full min-w-0 space-y-6 overflow-x-clip px-4">
      <PageMeta
        title="Overview"
        description="Command overview for OpnixLabs studio retainers, website traffic, lead inquiries, and editorial tools."
        noIndex
      />

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <Heading
          title="OpnixLabs Overview"
          description="Studio retainers, inbound Cal.com & contact leads, and blog velocity across opnixlabs.com."
        />

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => showComingSoonToast('Leads')}
            className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
          >
            <HugeiconsIcon icon={Mail01Icon} className="size-4" />
            <span>Inquiries</span>
          </button>
          <button
            type="button"
            onClick={() => showComingSoonToast('Case Studies')}
            className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
          >
            <HugeiconsIcon icon={Briefcase01Icon} className="size-4" />
            <span>Case Studies</span>
          </button>
          <Link to="/dashboard/blogs" className={cn(buttonVariants({ size: 'sm' }))}>
            <span>Open Blogs</span>
            <HugeiconsIcon icon={ArrowRight01Icon} data-icon="inline-end" />
          </Link>
        </div>
      </div>

      {/* Top Row: 3 Studio KPI Cards on Left + Channel Traffic on Right */}
      <div className="grid gap-4 xl:grid-cols-12">
        <div className="grid min-w-0 gap-3 sm:grid-cols-3 sm:gap-4 xl:col-span-8">
          {STUDIO_KPI_CARDS.map((stat) => (
            <StatCard
              key={stat.label}
              {...stat}
              className="flex h-full flex-col justify-between border border-border/70 p-4"
            />
          ))}
        </div>

        <TrafficCard
          title="Site & Blog Traffic"
          unit="visits"
          channels={STUDIO_TRAFFIC_CHANNELS}
          ranges={STUDIO_TRAFFIC_RANGES}
          defaultRange="day"
          height={80}
          className="h-full xl:col-span-4 border border-border/70"
        />
      </div>

      {/* Main Row: Studio Revenue & Lead Sources */}
      <div className="grid gap-4 lg:grid-cols-12">
        <ChartCard
          title="Studio Retainers & Project Revenue"
          description="Web engineering, Next.js & cloud retainer curve across 7D, 30D, and 1Y (sample)"
          className="lg:col-span-7 xl:col-span-8 border border-border/70"
        >
          <InteractiveAreaChart
            data={STUDIO_REVENUE_SERIES}
            defaultRange="30D"
            title="Monthly Studio Run Rate"
            height={280}
            chartClassName="text-primary"
          />
        </ChartCard>

        <ChartCard
          title="Inbound Lead Sources"
          description="Click a channel in the legend to filter studio inquiry sources (sample)"
          className="flex flex-col justify-between lg:col-span-5 xl:col-span-4 border border-border/70"
        >
          <DonutChart
            data={STUDIO_LEAD_SOURCES}
            size={215}
            thickness={15}
            centerLabel="Inquiries"
            ariaLabel="OpnixLabs inbound lead sources"
            className="my-auto"
          />
        </ChartCard>
      </div>
    </section>
  );
}
