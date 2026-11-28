import type { UserRole, WorkspaceUserDTO } from '@opnixlabs/api-contract';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Gear, Shield, Users } from 'reicon-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { authClient } from '@/lib/auth-client';
import { orpc } from '@/lib/orpc';
import { Heading, PageMeta, Section } from '@/shared';

const WORKSPACE_USERS_KEY = ['workspace-users'] as const;

export function Settings() {
  const queryClient = useQueryClient();
  const { data: session } = authClient.useSession();

  const currentUser = session?.user as
    { id?: string; name?: string; email?: string; role?: string } | undefined;
  const currentRole: UserRole = currentUser?.role === 'admin' ? 'admin' : 'member';
  const isAdmin = currentRole === 'admin';

  const { data, isLoading, isError, error } = useQuery({
    queryKey: WORKSPACE_USERS_KEY,
    queryFn: () => orpc.users.list(),
    enabled: isAdmin,
  });

  const updateRoleMutation = useMutation({
    mutationFn: (payload: { userId: string; role: UserRole }) => orpc.users.updateRole(payload),
    onSuccess: (updated: WorkspaceUserDTO) => {
      void queryClient.invalidateQueries({ queryKey: WORKSPACE_USERS_KEY });
      toast.success(`Updated ${updated.name}'s role to ${updated.role}`);
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : 'Failed to update role');
    },
  });

  const users = data?.items ?? [];

  return (
    <>
      <PageMeta
        title="Settings — Opnix Labs CRM"
        description="Manage Opnix organization settings and member roles."
        noIndex
      />
      <Section className="space-y-6">
        <Heading
          title="Settings"
          description="Organization details and role-based access for the Opnix workspace."
          badge="Opnix"
        />

        <section className="space-y-4 rounded-2xl border border-border/60 bg-card/50 p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Gear size={18} weight="Filled" />
              </div>
              <div className="space-y-0.5">
                <h2 className="text-base font-medium text-foreground">Opnix Organization</h2>
                <p className="text-sm text-muted-foreground">
                  Signed in as {currentUser?.name || currentUser?.email || 'User'}
                </p>
              </div>
            </div>

            <Badge
              variant="outline"
              className={
                isAdmin
                  ? 'rounded-full border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium capitalize text-emerald-600 dark:text-emerald-400'
                  : 'rounded-full border-border/60 bg-muted/50 px-3 py-1 text-xs font-medium capitalize text-muted-foreground'
              }
            >
              {currentRole}
            </Badge>
          </div>

          <p className="text-sm text-muted-foreground">
            {isAdmin
              ? 'You have full Admin access to create, edit, schedule, delete, and manage workspace roles.'
              : 'You have Member (read-only) access. You can view all CRM content, while creating, editing, and deleting require an Admin role.'}
          </p>
        </section>

        {isAdmin ? (
          <section className="space-y-4 rounded-2xl border border-border/60 bg-card/50 p-5">
            <div className="flex items-center gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Users size={18} weight="Filled" />
              </div>
              <div className="space-y-0.5">
                <h2 className="text-base font-medium text-foreground">Members &amp; Roles</h2>
                <p className="text-sm text-muted-foreground">
                  Promote members to Admin or set them to read-only Member access.
                </p>
              </div>
            </div>

            {isError ? (
              <p className="text-sm text-destructive">
                {error instanceof Error ? error.message : 'Unable to load workspace users.'}
              </p>
            ) : isLoading ? (
              <p className="text-sm text-muted-foreground">Loading members...</p>
            ) : (
              <ul className="divide-y divide-border/50">
                {users.map((member) => (
                  <li
                    key={member.id}
                    className="flex flex-col gap-3 py-3 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <p className="truncate text-sm font-medium text-foreground">{member.name}</p>
                      <p className="truncate text-sm text-muted-foreground">{member.email}</p>
                    </div>

                    <Select
                      value={member.role}
                      disabled={updateRoleMutation.isPending}
                      onValueChange={(value) => {
                        if (value === 'admin' || value === 'member') {
                          updateRoleMutation.mutate({ userId: member.id, role: value });
                        }
                      }}
                    >
                      <SelectTrigger
                        aria-label={`Role for ${member.name}`}
                        className="h-9 w-36 rounded-lg border-border/60 bg-muted/50 px-3 text-sm capitalize hover:bg-muted"
                      >
                        <SelectValue>{member.role}</SelectValue>
                      </SelectTrigger>
                      <SelectContent align="end" alignItemWithTrigger={false}>
                        <SelectItem value="member" className="text-sm">
                          Member
                        </SelectItem>
                        <SelectItem value="admin" className="text-sm">
                          Admin
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ) : (
          <section className="flex items-start gap-3 rounded-2xl border border-border/60 bg-card/50 p-5">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
              <Shield size={18} weight="Filled" />
            </div>
            <div className="space-y-0.5">
              <h2 className="text-base font-medium text-foreground">Role Permissions</h2>
              <p className="text-sm text-muted-foreground">
                Contact an Opnix Admin if you need permission to create or modify blogs and MCP
                keys.
              </p>
            </div>
          </section>
        )}
      </Section>
    </>
  );
}
