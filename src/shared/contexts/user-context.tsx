'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  endSession,
  hasFirebaseSession,
  onSignedOut,
} from '@/shared/lib/auth-client';
import type { Permission } from '@/shared/types/permisos';

interface User {
  id: string;
  nombre: string;
  rol: 'admin' | 'directiva' | 'ujier';
  email?: string;
  activo?: boolean;
  permisos?: Permission[];
}

interface UserContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  logout: () => void;
  isLoading: boolean;
  refreshUser: () => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const checkUserSession = async () => {
    setIsLoading(true);

    try {
      // Verificar si hay una sesión activa
      const response = await fetch('/api/auth/check-session');

      if (response.ok) {
        const data = await response.json();
        // Firestore exige la sesión de Firebase Auth, no solo la del servidor
        if (data.user && (await hasFirebaseSession(data.user.id))) {
          const userInfo: User = {
            id: data.user.id,
            nombre: data.user.nombre,
            rol: data.user.rol,
            email: data.user.email,
            activo: data.user.activo,
            permisos: data.user.permisos || [],
          };

          setUser(userInfo);
        } else {
          if (data.user) {
            // Cookie que quedó de un cierre de sesión que no llegó al servidor
            await endSession();
          }
          setUser(null);
        }
      } else {
        // No hay sesión válida
        setUser(null);
      }
    } catch (error) {
      console.error('Error verificando sesión:', error);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Earlier versions kept a copy of the user here that nothing read
    localStorage.removeItem('currentUser');
    checkUserSession();
    return onSignedOut(() => setUser(null));
  }, []);

  const logout = async () => {
    await endSession();
    setUser(null);
    window.location.href = '/login';
  };

  const value = {
    user,
    setUser,
    logout,
    isLoading,
    refreshUser: checkUserSession,
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}
