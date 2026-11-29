import { useState, type FormEvent } from 'react';
import type { UserRole, WorkspaceUserDTO } from '@print-os/api-contract';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export interface UpdateRoleDialogProps {
  user: WorkspaceUserDTO | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (userId: string, role: UserRole) => Promise<void>;
  isSubmitting?: boolean;
}

export function UpdateRoleDialog({
  user,
  open,
  onOpenChange,
  onConfirm,
  isSubmitting = false,
}: UpdateRoleDialogProps) {
  const [role, setRole] = useState<UserRole | null>(null);

  if (!user) return null;

  const selectedRole = role ?? user.role;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await onConfirm(user.id, selectedRole);
    setRole(null);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) setRole(null);
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Assign User Role</DialogTitle>
            <DialogDescription>
              {user.name} ({user.email})
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Workspace role</Label>
            <Select
              value={selectedRole}
              onValueChange={(val) => {
                if (val) setRole(val as UserRole);
              }}
            >
              <SelectTrigger className="w-full" aria-label="Select workspace role">
                <SelectValue>
                  {selectedRole === 'admin'
                    ? 'Admin'
                    : selectedRole === 'member'
                      ? 'Member'
                      : 'Customer'}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="member">Member</SelectItem>
                <SelectItem value="customer">Customer</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || selectedRole === user.role}>
              {isSubmitting ? 'Saving...' : 'Save Role'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
