import { Logout01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { authClient } from '@/lib/auth-client';
import { Heading, PageMeta, Section } from '@/shared';
import { ProfileDetailsCard } from './components/ProfileDetailsCard';
import { ProfileSecurityCard } from './components/ProfileSecurityCard';
import { ProfileSessionsCard } from './components/ProfileSessionsCard';

interface LinkedAccount {
  id: string;
  providerId: string;
}

export function Profiles() {
  const navigate = useNavigate();
  const { data: session, isPending, refetch } = authClient.useSession();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const { data: accounts = [], isLoading: isAccountsLoading } = useQuery<LinkedAccount[]>({
    queryKey: ['auth', 'accounts', session?.user.id],
    enabled: Boolean(session?.user.id),
    queryFn: async () => {
      const { data, error } = await authClient.listAccounts();
      if (error) {
        throw new Error(error.message ?? 'Failed to load linked accounts');
      }
      return (data ?? []) as LinkedAccount[];
    },
  });

  const hasCredentialAccount = accounts.some((account) => account.providerId === 'credential');
  const hasGoogleAccount = accounts.some((account) => account.providerId === 'google');

  async function handleSignOut() {
    setIsSigningOut(true);
    try {
      const { error } = await authClient.signOut();
      if (error) {
        toast.error(error.message ?? 'Failed to sign out');
        return;
      }
      toast.success('Signed out');
      navigate('/');
    } finally {
      setIsSigningOut(false);
    }
  }

  if (isPending || !session?.user) {
    return (
      <Section className="mx-auto flex min-h-[40vh] max-w-7xl items-center justify-center">
        <PageMeta title="Profile" description="Manage your account settings." noIndex />
        <Spinner className="size-6 text-muted-foreground" />
      </Section>
    );
  }

  return (
    <Section className="mx-auto max-w-7xl">
      <PageMeta
        title="Profile"
        description="Manage your account details, security, and active sessions."
        noIndex
      />

      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <Heading
          title="Profile & Security"
          description="Manage your workspace identity, sign-in method, and active devices."
        />

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isSigningOut}
          onClick={handleSignOut}
          className="self-start sm:self-auto"
        >
          <HugeiconsIcon icon={Logout01Icon} strokeWidth={2} data-icon="inline-start" />
          <span>{isSigningOut ? 'Signing out...' : 'Sign out'}</span>
        </Button>
      </div>

      {/* Primary Profile Identity + Details */}
      <ProfileDetailsCard
        key={`${session.user.id}-${session.user.name}-${session.user.image ?? ''}`}
        user={session.user}
        hasGoogleAccount={!isAccountsLoading && hasGoogleAccount}
        hasCredentialAccount={!isAccountsLoading && hasCredentialAccount}
        onUpdated={async () => {
          await refetch();
        }}
      />

      {/* Password change is only applicable when a credential (password) account exists */}
      {!isAccountsLoading && hasCredentialAccount ? <ProfileSecurityCard /> : null}

      {/* Compact collapsible Active Sessions */}
      <ProfileSessionsCard currentSessionId={session.session.id} />
    </Section>
  );
}
