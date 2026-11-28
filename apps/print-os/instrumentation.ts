import { OTLPLogExporter } from '@opentelemetry/exporter-logs-otlp-http';
import { resourceFromAttributes } from '@opentelemetry/resources';
import { BatchLogRecordProcessor, LoggerProvider } from '@opentelemetry/sdk-logs';

const projectToken = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;

let loggerProvider: LoggerProvider | undefined;

// Server-side OTLP logger is only enabled in production
if (process.env.NODE_ENV === 'production' && projectToken && host) {
  loggerProvider = new LoggerProvider({
    resource: resourceFromAttributes({ 'service.name': 'opnix-labs' }),
    processors: [
      new BatchLogRecordProcessor({
        exporter: new OTLPLogExporter({
          url: `${host.replace(/\/$/, '')}/i/v1/logs`,
          headers: {
            Authorization: `Bearer ${projectToken}`,
            'Content-Type': 'application/json',
          },
        }),
      }),
    ],
  });
}

export function register() {
  // Keep this provider isolated: only loggers obtained below export to PostHog.
  return undefined;
}

export function getPostHogLogger(name: string) {
  return loggerProvider?.getLogger(name);
}

export async function flushPostHogLogs() {
  await loggerProvider?.forceFlush();
}
