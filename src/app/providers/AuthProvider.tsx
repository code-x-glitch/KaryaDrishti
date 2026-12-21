import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { getProfile, signOut as apiSignOut } from '@/lib/api/auth';
import { supabase, supabaseConfigured } from '@/lib/supabase';
import type { Profile } from '@/types';

interface AuthContextValue {
  configured: boolean;
  loading: boolean;
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  profileError: string | null;
  refreshProfile: () => Promise<Profile | null>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(supabaseConfigured);
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  const refreshProfile = useCallback(async () => {
    if (!supabase || !user) {
      setProfile(null);
      return null;
    }
    try {
      setProfileError(null);
      const p = await getProfile(user.id);
      setProfile(p);
      return p;
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Failed to load profile.';
      setProfileError(message);
      setProfile(null);
      return null;
    }
  }, [user]);

  useEffect(() => {
    let mounted = true;
    const sb = supabase;
    if (!sb) {
      setLoading(false);
      return;
    }

    const init = async () => {
      setLoading(true);
      const { data, error } = await sb.auth.getSession();
      if (!mounted) return;
      if (error) {
        setProfileError(error.message);
        setSession(null);
        setUser(null);
        setProfile(null);
        setLoading(false);
        return;
      }
      setSession(data.session);
      setUser(data.session?.user ?? null);
      setLoading(false);
    };

    void init();

    const { data: sub } = sb.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      if (!nextSession) {
        setProfile(null);
        setProfileError(null);
      }
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    if (!supabase) return;
    if (!user) {
      setProfile(null);
      return;
    }
    setLoading(true);
    getProfile(user.id)
      .then((p) => { if (mounted) { setProfile(p); setProfileError(null); } })
      .catch((e: unknown) => { if (mounted) { setProfile(null); setProfileError(e instanceof Error ? e.message : 'Failed to load profile.'); } })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [user?.id]);

  const signOut = useCallback(async () => {
    await apiSignOut();
    setProfile(null);
    setSession(null);
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    configured: supabaseConfigured,
    loading,
    session,
    user,
    profile,
    profileError,
    refreshProfile,
    signOut,
  }), [loading, session, user, profile, profileError, refreshProfile, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
