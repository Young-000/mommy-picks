'use client';

import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { createBrowserSupabaseClient } from '@/data/datasources/supabase/client';

type User = {
  id: string;
  email: string;
  nickname: string;
  is_admin: boolean;
} | null;

type Child = {
  id: string;
  nickname: string;
  birth_month: string;
  ageInMonths: number;
};

type AuthContextType = {
  user: User;
  children: Child[];
  loading: boolean;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
  refreshChildren: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children: childrenProp }: { children: ReactNode }) {
  const [user, setUser] = useState<User>(null);
  const [children, setChildren] = useState<Child[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/user');
      const data = await res.json();
      setUser(data.user);
    } catch (error) {
      console.error('Failed to fetch user:', error);
      setUser(null);
    }
  }, []);

  const refreshChildren = useCallback(async () => {
    if (!user) {
      setChildren([]);
      return;
    }

    try {
      const res = await fetch('/api/children');
      if (res.ok) {
        const data = await res.json();
        setChildren(data.children || []);
      }
    } catch (error) {
      console.error('Failed to fetch children:', error);
    }
  }, [user]);

  useEffect(() => {
    const initAuth = async () => {
      await refreshUser();
      setLoading(false);
    };

    initAuth();

    // Supabase 인증 상태 변경 감지
    const supabase = createBrowserSupabaseClient();
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event) => {
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'TOKEN_REFRESHED') {
        await refreshUser();
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [refreshUser]);

  useEffect(() => {
    let cancelled = false;

    const fetchChildren = async () => {
      if (!user) {
        setChildren([]);
        return;
      }

      try {
        const res = await fetch('/api/children');
        if (res.ok && !cancelled) {
          const data = await res.json();
          setChildren(data.children || []);
        }
      } catch (error) {
        if (!cancelled) {
          console.error('Failed to fetch children:', error);
        }
      }
    };

    fetchChildren();

    return () => {
      cancelled = true;
    };
  }, [user]);

  const signOut = async () => {
    const supabase = createBrowserSupabaseClient();
    await supabase.auth.signOut();
    setUser(null);
    setChildren([]);
  };

  return (
    <AuthContext.Provider value={{ user, children, loading, signOut, refreshUser, refreshChildren }}>
      {childrenProp}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
