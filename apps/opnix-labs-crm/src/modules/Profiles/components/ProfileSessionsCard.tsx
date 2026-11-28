import {
  ArrowRight01Icon,
  Clock01Icon,
  LaptopIcon,
  SecurityCheckIcon,
  SmartPhone01Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Spinner } from '@/components/ui/spinner';
import { authClient } from '@/lib/auth-client';
import { cn } from '@/lib/utils';

interface SessionRecord {
  id: string;
  token: string;
  createdAt: Date | string;
  expiresAt: Date | string;
  ipAddress?: string | null;
  userAgent?: string | null;
}

const SESSIONS_QUERY_KEY = ['auth', 'sessions'] as const;

function parseDeviceLabel(userAgent?: string | null): { label: string; isMobile: boolean } {
  if (!userAgent) {
    return { label: 'Unknown device', isMobile: false };
  }

  const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(userAgent);
  const browser = /Edg\//i.test(userAgent)
    ? 'Edge'
    : /Chrome\//i.test(userAgent)
      ? 'Chrome'
      : /Firefox\//i.test(userAgent)
        ? 'Firefox'
        : /Safari\//i.test(userAgent)
          ? 'Safari'
          : 'Browser';

  const os = /Windows/i.test(userAgent)
    ? 'Windows'
    : /Mac OS X|Macintosh/i.test(userAgent)
      ? 'macOS'
      : /iPhone|iPad/i.test(userAgent)
        ? 'iOS'
        : /Android/i.test(userAgent)
          ? 'Android'
          : /Linux/i.test(userAgent)
            ? 'Linux'
            : 'OS';

  return { label: `${browser} on ${os}`, isMobile };
}

export function ProfileSessionsCard({ currentSessionId }: { currentSessionId: string }) {
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);

  const { data: sessions = [], isLoading } = useQuery<SessionRecord[]>({
    queryKey: SESSIONS_QUERY_KEY,
    queryFn: async () => {
      const { data, error } = await authClient.listSessions();
      if (error) {
        throw new Error(error.message ?? 'Failed to load active sessions');
      }
      return (data ?? []) as SessionRecord[];
    },
  });

  const revokeOneMutation = useMutation({
    mutationFn: async (token: string) => {
      const { error } = await authClient.revokeSession({ token });
      if (error) {
        throw new Error(error.message ?? 'Unable to revoke session');
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SESSIONS_QUERY_KEY });
      toast.success('Session signed out');
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : 'Unable to revoke session');
    },
  });

  const revokeOthersMutation = useMutation({
    mutationFn: async () => {
      const { error } = await authClient.revokeOtherSessions();
      if (error) {
        throw new Error(error.message ?? 'Unable to revoke other sessions');
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SESSIONS_QUERY_KEY });
      toast.success('Signed out of all other devices');
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : 'Unable to revoke other sessions');
    },
  });

  const hasOtherSessions = sessions.some((item) => item.id !== currentSessionId);
  const currentSession = sessions.find((item) => item.id === currentSessionId);
  const currentDevice = currentSession ? parseDeviceLabel(currentSession.userAgent).label : null;

  return (
    <Card className="gap-0 rounded-[20px] bg-white py-0 ring-1 ring-black/[0.07] dark:bg-[#0b0b0c] dark:ring-white/[0.07]">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <div
          className={cn(
            'flex flex-wrap items-center justify-between gap-3 px-5 py-4',
            isOpen && 'border-b border-border/60',
          )}
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <HugeiconsIcon icon={SecurityCheckIcon} strokeWidth={2} className="size-4" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-heading text-base font-medium text-foreground">
                  Active Sessions
                </h2>
                {!isLoading ? (
                  <Badge variant="secondary" className="gap-1.5 text-[11px] font-medium">
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-emerald-500" />
                    {sessions.length} {sessions.length === 1 ? 'device' : 'devices'}
                  </Badge>
                ) : null}
              </div>
              <p className="truncate text-xs text-muted-foreground">
                {isOpen
                  ? 'Devices currently signed into your account.'
                  : (currentDevice ?? 'View or manage signed-in devices.')}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {hasOtherSessions ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={revokeOthersMutation.isPending}
                onClick={() => revokeOthersMutation.mutate()}
              >
                {revokeOthersMutation.isPending ? 'Signing out...' : 'Sign out others'}
              </Button>
            ) : null}

            <CollapsibleTrigger
              render={
                <Button type="button" variant="ghost" size="sm" className="gap-1.5">
                  <span>{isOpen ? 'Minimize' : 'Manage'}</span>
                  <HugeiconsIcon
                    icon={ArrowRight01Icon}
                    strokeWidth={2}
                    className={cn(
                      'size-3.5 transition-transform duration-200',
                      isOpen && 'rotate-90',
                    )}
                  />
                </Button>
              }
            />
          </div>
        </div>

        <CollapsibleContent>
          <CardContent className="py-4">
            {isLoading ? (
              <div className="flex items-center justify-center py-6">
                <Spinner className="size-5 text-muted-foreground" />
              </div>
            ) : sessions.length === 0 ? (
              <p className="py-4 text-center text-sm text-muted-foreground">
                No active sessions found.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {sessions.map((item) => {
                  const isCurrent = item.id === currentSessionId;
                  const { label, isMobile } = parseDeviceLabel(item.userAgent);
                  const startedAt = new Date(item.createdAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                  });

                  return (
                    <li
                      key={item.id}
                      className={cn(
                        'flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3 transition-colors',
                        isCurrent
                          ? 'border-primary/25 bg-primary/[0.04]'
                          : 'border-border/70 bg-muted/25 dark:bg-white/[0.02]',
                      )}
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <div
                          className={cn(
                            'flex size-8 shrink-0 items-center justify-center rounded-xl ring-1',
                            isCurrent
                              ? 'bg-primary/10 text-primary ring-primary/20'
                              : 'bg-background text-foreground ring-border',
                          )}
                        >
                          <HugeiconsIcon
                            icon={isMobile ? SmartPhone01Icon : LaptopIcon}
                            strokeWidth={2}
                            className="size-4"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate text-sm font-medium text-foreground">{label}</p>
                            {isCurrent ? (
                              <Badge variant="secondary" className="gap-1.5 text-[11px]">
                                <span
                                  aria-hidden="true"
                                  className="size-1.5 rounded-full bg-emerald-500"
                                />
                                Current
                              </Badge>
                            ) : null}
                          </div>
                          <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-muted-foreground">
                            <HugeiconsIcon
                              icon={Clock01Icon}
                              strokeWidth={2}
                              className="size-3 shrink-0"
                            />
                            <span>Started {startedAt}</span>
                            {item.ipAddress ? (
                              <span className="truncate">• {item.ipAddress}</span>
                            ) : null}
                          </p>
                        </div>
                      </div>

                      {!isCurrent ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={revokeOneMutation.isPending}
                          onClick={() => revokeOneMutation.mutate(item.token)}
                          className="shrink-0"
                        >
                          Revoke
                        </Button>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
