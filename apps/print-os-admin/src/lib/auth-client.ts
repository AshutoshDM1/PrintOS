import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './supabase';

export interface AuthSessionData {
  session: Session & { id: string };
  user: {
    id: string;
    email: string;
    name: string;
    image?: string | null;
    role: 'admin' | 'member' | 'customer';
    emailVerified: boolean;
    createdAt: Date;
  };
}

function mapSession(session: Session | null): AuthSessionData | null {
  if (!session) return null;
  const u = session.user;
  const meta = u.user_metadata ?? {};
  const appRole = u.app_metadata?.role;
  const role: 'admin' | 'member' | 'customer' =
    appRole === 'admin'
      ? 'admin'
      : appRole === 'member'
        ? 'member'
        : appRole === 'customer'
          ? 'customer'
          : meta.signup_source === 'crm' || meta.role === 'member'
            ? 'member'
            : 'customer';
  return {
    session: {
      ...session,
      id: session.access_token.slice(0, 16),
    },
    user: {
      id: u.id,
      email: u.email ?? '',
      name: (meta.full_name as string) || (meta.name as string) || u.email || 'User',
      image: (meta.avatar_url as string) || null,
      role,
      emailVerified: Boolean(u.email_confirmed_at),
      createdAt: new Date(u.created_at),
    },
  };
}

export function useSupabaseSession() {
  const [data, setData] = useState<AuthSessionData | null>(null);
  const [isPending, setIsPending] = useState(true);

  const refetch = async () => {
    const { data: res } = await supabase.auth.refreshSession();
    setData(mapSession(res.session));
    setIsPending(false);
  };

  useEffect(() => {
    let mounted = true;
    void supabase.auth.getSession().then(({ data: res }) => {
      if (!mounted) return;
      setData(mapSession(res.session));
      setIsPending(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      setData(mapSession(session));
      setIsPending(false);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  return { data, isPending, refetch };
}

export const authClient = {
  useSession: useSupabaseSession,
  signOut: () => supabase.auth.signOut(),
  updateUser: async (payload: { name?: string; image?: string }) => {
    const { error } = await supabase.auth.updateUser({
      data: {
        ...(payload.name !== undefined ? { full_name: payload.name } : {}),
        ...(payload.image !== undefined ? { avatar_url: payload.image } : {}),
      },
    });
    return { error };
  },
  changePassword: async (payload: {
    currentPassword?: string;
    newPassword: string;
    revokeOtherSessions?: boolean;
  }) => {
    const { error } = await supabase.auth.updateUser({
      password: payload.newPassword,
    });
    return { error };
  },
  listAccounts: async () => ({
    data: [] as unknown[],
    error: null as { message?: string } | null,
  }),
  listSessions: async () => ({
    data: [] as unknown[],
    error: null as { message?: string } | null,
  }),
  revokeSession: async (_payload: { token: string }) => ({
    error: null as { message?: string } | null,
  }),
  revokeOtherSessions: async () => ({
    error: null as { message?: string } | null,
  }),
};
