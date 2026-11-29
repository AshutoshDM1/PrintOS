'use client';

import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/useAuth';
import { useProfile, useUpdateProfile } from '@/hooks/useProfile';

export function CompleteProfileDialog() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { data: profile, isLoading: profileLoading } = useProfile(isAuthenticated);
  const updateProfile = useUpdateProfile();

  const [companyName, setCompanyName] = useState('');
  const [phone, setPhone] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const needsProfileCompletion =
    Boolean(isAuthenticated && !authLoading && !profileLoading && profile) &&
    (!profile?.companyName?.trim() || !profile?.phone?.trim());

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setFormError(null);

    const trimmedCompany = (companyName || profile.companyName || '').trim();
    const trimmedPhone = (phone || profile.phone || '').trim();

    if (trimmedCompany.length < 2) {
      setFormError('Please enter your company or organization name.');
      return;
    }

    if (trimmedPhone.length < 7) {
      setFormError('Please enter a valid phone number.');
      return;
    }

    try {
      await updateProfile.mutateAsync({
        fullName: profile.fullName,
        companyName: trimmedCompany,
        phone: trimmedPhone,
      });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to update profile.');
    }
  };

  return (
    <Dialog open={needsProfileCompletion} onOpenChange={() => {}}>
      <DialogContent showCloseButton={false} className="sm:max-w-md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Complete Your Business Profile</DialogTitle>
            <DialogDescription>
              Please provide your company name and phone number before placing an order.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            {formError && (
              <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {formError}
              </p>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="complete-company" className="text-xs text-muted-foreground">
                Company Name
              </Label>
              <Input
                id="complete-company"
                placeholder="e.g. Acme Events Pvt Ltd"
                value={companyName || profile?.companyName || ''}
                onChange={(e) => setCompanyName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="complete-phone" className="text-xs text-muted-foreground">
                Phone Number
              </Label>
              <Input
                id="complete-phone"
                type="tel"
                placeholder="e.g. +91 98765 43210"
                value={phone || profile?.phone || ''}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="submit" disabled={updateProfile.isPending} className="w-full sm:w-auto">
              {updateProfile.isPending ? 'Saving...' : 'Save & Continue'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
