import posthog from 'posthog-js';

const projectToken = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;

// PostHog is only initialized in production to keep dev testing isolated
if (process.env.NODE_ENV === 'production') {
  if (!projectToken) {
    throw new Error('Missing required environment variable: NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN');
  }
  if (!host) {
    throw new Error('Missing required environment variable: NEXT_PUBLIC_POSTHOG_HOST');
  }

  posthog.init(projectToken, {
    api_host: host,
    defaults: '2026-01-30',
    capture_exceptions: true,
  });
}
