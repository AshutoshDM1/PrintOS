import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { UserRole, WorkspaceUserDTO } from '@print-os/api-contract';
import { AlertCircle, MoreHorizontal, RefreshCw, Shield, Users as UsersIcon } from 'lucide-react';
import { toast } from 'sonner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { orpc } from '@/lib/orpc';
import { DataTable, type DataTableColumn, Heading, Section } from '@/shared';
import { UpdateRoleDialog } from './dialogs/UpdateRoleDialog';

export function UsersList() {
  const queryClient = useQueryClient();
  const [editingUser, setEditingUser] = useState<WorkspaceUserDTO | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => orpc.users.list(),
  });

  const updateRoleMutation = useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: UserRole }) =>
      orpc.users.updateRole({ userId, role }),
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      toast.success(`Updated ${updated.email} to ${updated.role}.`);
      setEditingUser(null);
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : 'Failed to update role.');
    },
  });

  const columns: DataTableColumn<WorkspaceUserDTO>[] = [
    {
      key: 'user',
      header: 'Account',
      cell: (u) => (
        <div className="space-y-0.5">
          <p className="font-medium text-foreground">{u.name}</p>
          <p className="text-xs text-muted-foreground">{u.email}</p>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      cell: (u) => (
        <Badge variant={u.role === 'admin' ? 'default' : 'secondary'}>
          {u.role === 'admin' ? 'Admin' : 'Member'}
        </Badge>
      ),
    },
    {
      key: 'createdAt',
      header: 'Joined',
      cell: (u) => (
        <span className="text-xs text-muted-foreground">
          {new Date(u.createdAt).toLocaleDateString()}
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      headerClassName: 'w-12 text-right',
      cellClassName: 'text-right',
      cell: (u) => (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`Actions for ${u.email}`}
              />
            }
          >
            <MoreHorizontal className="size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setEditingUser(u)}>
              <Shield className="size-4" />
              <span>Assign role</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <Section>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Heading
          title="Staff & User Roles"
          description="Inspect accounts and assign supported roles via server-enforced admin operations."
          badge={data?.items.length}
        />
        <Button type="button" variant="outline" size="sm" onClick={() => refetch()}>
          <RefreshCw className="size-3.5" aria-hidden="true" />
          Refresh
        </Button>
      </div>

      {isError ? (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertDescription>
            {error instanceof Error ? error.message : 'Failed to load users.'}
          </AlertDescription>
        </Alert>
      ) : (
        <DataTable
          columns={columns}
          data={data?.items ?? []}
          getRowKey={(u) => u.id}
          isLoading={isLoading}
          emptyState={
            <Empty className="border-0 py-6">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <UsersIcon />
                </EmptyMedia>
                <EmptyTitle>No accounts found</EmptyTitle>
                <EmptyDescription>Supabase Auth accounts will appear here.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          }
        />
      )}

      <UpdateRoleDialog
        user={editingUser}
        open={Boolean(editingUser)}
        onOpenChange={(open) => {
          if (!open) setEditingUser(null);
        }}
        onConfirm={async (userId, role) => {
          await updateRoleMutation.mutateAsync({ userId, role });
        }}
        isSubmitting={updateRoleMutation.isPending}
      />
    </Section>
  );
}

export default UsersList;
