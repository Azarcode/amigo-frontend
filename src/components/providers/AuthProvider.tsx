'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { authApi } from '@/features/auth/api/auth.api';
import { LoginDto, Role, SafeUser, SectorType } from '@/features/auth/types/auth.types';
import { tokenStorage } from '@/lib/auth/token';

interface AuthContextType {
  user: SafeUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  role: Role | null;
  isSuperAdmin: boolean;
  isAdmin: boolean;
  isManager: boolean;
  isPrivileged: boolean; // SUPER_ADMIN, ADMIN or MANAGER
  canAccessAmigoFees: boolean;
  canAccessCollegeFees: boolean;
  canAccessGroupChat: boolean;
  activeSector: SectorType;
  canSwitchSector: boolean;
  setActiveSector: (sector: SectorType) => void;
  login: (dto: LoginDto, chosenSector?: SectorType) => Promise<SafeUser>;
  logout: () => void;
  refreshProfile: () => Promise<SafeUser | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SafeUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeSector, setActiveSectorState] = useState<SectorType>('EDUCATION');
  const router = useRouter();

  const syncActiveSector = (u: SafeUser | null, chosen?: SectorType) => {
    if (!u) return;
    const allowed = u.allowedSectors || ['EDUCATION'];
    const isSuper = u.role === 'SUPER_ADMIN' || u.role === 'ADMIN' || u.email === 'admin@crm.local';

    if (!isSuper && allowed.length === 1) {
      const single = allowed[0];
      setActiveSectorState(single);
      if (typeof window !== 'undefined') {
        localStorage.setItem('amigos_active_sector', single);
      }
      return;
    }

    if (chosen && (isSuper || allowed.includes(chosen))) {
      setActiveSectorState(chosen);
      if (typeof window !== 'undefined') {
        localStorage.setItem('amigos_active_sector', chosen);
      }
      return;
    }

    const saved = typeof window !== 'undefined' ? (localStorage.getItem('amigos_active_sector') as SectorType) : null;
    if (saved && (isSuper || allowed.includes(saved))) {
      setActiveSectorState(saved);
    } else {
      const def = isSuper || allowed.includes('EDUCATION') ? 'EDUCATION' : 'JOBS';
      setActiveSectorState(def);
      if (typeof window !== 'undefined') {
        localStorage.setItem('amigos_active_sector', def);
      }
    }
  };

  const setActiveSector = (sector: SectorType) => {
    setActiveSectorState(sector);
    if (typeof window !== 'undefined') {
      localStorage.setItem('amigos_active_sector', sector);
    }
  };

  const fetchProfile = async (): Promise<SafeUser | null> => {
    const token = tokenStorage.get();
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return null;
    }

    try {
      const profile = await authApi.getProfile();
      setUser(profile);
      syncActiveSector(profile);
      return profile;
    } catch {
      tokenStorage.clear();
      setUser(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const login = async (dto: LoginDto, chosenSector?: SectorType): Promise<SafeUser> => {
    const result = await authApi.login(dto);
    tokenStorage.set(result.accessToken);
    setUser(result.user);
    syncActiveSector(result.user, chosenSector);
    return result.user;
  };

  const logout = () => {
    tokenStorage.clear();
    setUser(null);
    router.push('/login');
  };

  const role = user?.role ?? null;
  const isSuperAdmin = role === 'SUPER_ADMIN' || user?.email === 'admin@crm.local';
  const isAdmin = role === 'ADMIN' || isSuperAdmin;
  const isManager = role === 'MANAGER';
  const isPrivileged = isSuperAdmin || isAdmin || isManager;
  const canAccessAmigoFees = isSuperAdmin || isAdmin || !!user?.canAccessAmigoFees;
  const canAccessCollegeFees = isSuperAdmin || isAdmin || !!user?.canAccessCollegeFees;
  const canAccessGroupChat = isSuperAdmin || !!user?.canAccessGroupChat;

  const allowedSectors = user?.allowedSectors || ['EDUCATION'];
  const canSwitchSector =
    isSuperAdmin ||
    isAdmin ||
    (allowedSectors.includes('EDUCATION') && allowedSectors.includes('JOBS'));

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        role,
        isSuperAdmin,
        isAdmin,
        isManager,
        isPrivileged,
        canAccessAmigoFees,
        canAccessCollegeFees,
        canAccessGroupChat,
        activeSector,
        canSwitchSector,
        setActiveSector,
        login,
        logout,
        refreshProfile: fetchProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
