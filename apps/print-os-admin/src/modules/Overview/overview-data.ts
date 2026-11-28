import type { DonutDatum } from '@/components/easy-ui/donut-chart';
import type { AreaChartData } from '@/components/easy-ui/interactive-area-chart';
import type { StatCardProps } from '@/components/easy-ui/stat-card';
import type { TrafficChannel, TrafficRange } from '@/components/easy-ui/traffic-card';

const DAY_MS = 86_400_000;
const ANCHOR_UTC = Date.UTC(2026, 10, 26);

function makeStudioSeries(
  days: number,
  seed: number,
  start: number,
  drift: number,
  spread: number,
) {
  let s = seed;
  let value = start;
  return Array.from({ length: days }, (_, index) => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    const rand = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    value +=
      drift + (rand - 0.46) * spread + Math.sin(index / Math.max(2, days / 5)) * spread * 0.2;
    value = Math.max(value, start * 0.55);
    return {
      date: ANCHOR_UTC - (days - 1 - index) * DAY_MS,
      value: Math.round(value),
    };
  });
}

const integerFmt = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 0,
});

export const STUDIO_KPI_CARDS: StatCardProps[] = [
  {
    label: 'Active Inquiries',
    value: 38,
    previous: 29,
    trend: [18, 21, 24, 23, 27, 31, 34, 38],
    trendLabels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'This week'],
    period: 'Contact & Cal.com (sample)',
    format: (n) => integerFmt.format(Math.round(n)),
    color: '#3b82f6',
  },
  {
    label: 'Published Blogs',
    value: 24,
    previous: 19,
    trend: [12, 14, 15, 17, 19, 20, 22, 24],
    trendLabels: ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Current'],
    period: 'Incl. AI Auto-Blog (sample)',
    format: (n) => integerFmt.format(Math.round(n)),
    color: '#34d1bf',
  },
  {
    label: 'Inquiry Reply SLA',
    value: 1.6,
    previous: 2.4,
    goodWhen: 'down',
    trend: [2.9, 2.7, 2.5, 2.4, 2.1, 1.9, 1.7, 1.6],
    trendLabels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'This week'],
    period: 'First response time (sample)',
    format: (n) => `${n.toFixed(1)}h`,
    color: '#a78bfa',
  },
];

export const STUDIO_REVENUE_SERIES: AreaChartData = {
  '7D': makeStudioSeries(7, 21, 42500, 950, 1800),
  '30D': makeStudioSeries(30, 14, 34200, 480, 2400),
  '1Y': makeStudioSeries(180, 7, 18500, 175, 2100),
};

export const STUDIO_LEAD_SOURCES: DonutDatum[] = [
  { label: 'Cal.com Bookings', value: 46, color: '#3b82f6' },
  { label: 'Contact Form', value: 38, color: '#34d1bf' },
  { label: 'Technical Blogs', value: 29, color: '#a78bfa' },
  { label: 'WhatsApp & @opnixlabs', value: 19, color: '#ffb44c' },
];

export const STUDIO_TRAFFIC_CHANNELS: TrafficChannel[] = [
  { id: 'blogs', label: 'Tech Blogs', color: '#3b82f6' },
  { id: 'landing', label: 'Landing & Brand', color: '#34d1bf' },
  { id: 'studies', label: 'Case Studies', color: '#a78bfa' },
  { id: 'contact', label: 'Contact & Cal', color: '#ffb44c' },
];

export const STUDIO_TRAFFIC_RANGES: TrafficRange[] = [
  {
    id: 'day',
    label: 'Day',
    caption: 'opnixlabs.com sessions (14d sample)',
    points: [
      { label: 'Nov 13', values: { blogs: 290, landing: 210, studies: 118, contact: 58 } },
      { label: 'Nov 14', values: { blogs: 318, landing: 224, studies: 126, contact: 66 } },
      { label: 'Nov 15', values: { blogs: 274, landing: 196, studies: 104, contact: 51 } },
      { label: 'Nov 16', values: { blogs: 256, landing: 184, studies: 96, contact: 48 } },
      { label: 'Nov 17', values: { blogs: 358, landing: 248, studies: 142, contact: 74 } },
      { label: 'Nov 18', values: { blogs: 392, landing: 266, studies: 154, contact: 82 } },
      { label: 'Nov 19', values: { blogs: 376, landing: 254, studies: 146, contact: 77 } },
      { label: 'Nov 20', values: { blogs: 422, landing: 282, studies: 164, contact: 89 } },
      { label: 'Nov 21', values: { blogs: 408, landing: 274, studies: 158, contact: 85 } },
      { label: 'Nov 22', values: { blogs: 342, landing: 232, studies: 130, contact: 68 } },
      { label: 'Nov 23', values: { blogs: 326, landing: 220, studies: 124, contact: 63 } },
      { label: 'Nov 24', values: { blogs: 452, landing: 298, studies: 176, contact: 94 } },
      { label: 'Nov 25', values: { blogs: 484, landing: 314, studies: 188, contact: 102 } },
      { label: 'Nov 26', values: { blogs: 510, landing: 328, studies: 196, contact: 109 } },
    ],
  },
  {
    id: 'week',
    label: 'Week',
    caption: 'Weekly site & blog reach (8w sample)',
    points: [
      { label: 'Oct 05', values: { blogs: 1840, landing: 1320, studies: 740, contact: 360 } },
      { label: 'Oct 12', values: { blogs: 1980, landing: 1410, studies: 790, contact: 392 } },
      { label: 'Oct 19', values: { blogs: 2140, landing: 1490, studies: 835, contact: 418 } },
      { label: 'Oct 26', values: { blogs: 2290, landing: 1565, studies: 880, contact: 446 } },
      { label: 'Nov 02', values: { blogs: 2430, landing: 1640, studies: 930, contact: 472 } },
      { label: 'Nov 09', values: { blogs: 2580, landing: 1715, studies: 975, contact: 498 } },
      { label: 'Nov 16', values: { blogs: 2740, landing: 1790, studies: 1025, contact: 526 } },
      { label: 'Nov 23', values: { blogs: 2910, landing: 1885, studies: 1080, contact: 558 } },
    ],
  },
];
