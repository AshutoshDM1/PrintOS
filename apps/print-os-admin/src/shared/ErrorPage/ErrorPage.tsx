import { isRouteErrorResponse, Link, useRouteError } from 'react-router';
import { Button } from '@/components/ui/button';
import { PageMeta } from '@/shared/PageMeta/PageMeta';

export function ErrorPage() {
  const error = useRouteError();

  let statusCode = '404';
  let title = 'Page not found';
  let message = 'The page you are looking for does not exist or has been moved.';

  if (isRouteErrorResponse(error)) {
    statusCode = String(error.status);
    title = error.statusText || 'Unexpected error';
    message = typeof error.data === 'string' && error.data ? error.data : message;
  } else if (error instanceof Error) {
    statusCode = '500';
    title = 'Something went wrong';
    message = error.message;
  }

  return (
    <>
      <PageMeta title={`${statusCode} — ${title}`} description={message} />
      <main className="flex min-h-screen flex-col items-center justify-center bg-background px-6 text-center">
        <div className="max-w-md space-y-5">
          <p className="font-mono text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase">
            Error {statusCode}
          </p>
          <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {title}
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">{message}</p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <Button
              render={<Link to="/" />}
              nativeButton={false}
              variant="default"
              className="h-10 rounded-xl px-5"
            >
              Back to Sign In
            </Button>
            <Button
              render={<Link to="/dashboard" />}
              nativeButton={false}
              variant="outline"
              className="h-10 rounded-xl px-5"
            >
              Go to Dashboard
            </Button>
          </div>
        </div>
      </main>
    </>
  );
}
