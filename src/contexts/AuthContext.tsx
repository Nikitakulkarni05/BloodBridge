import React, { createContext, useContext, useState, ReactNode } from 'react';

export type UserRole = 'admin' | 'donor' | 'receiver';

interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => boolean;
  signup: (name: string, email: string, password: string, role: UserRole) => boolean;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('bbms_user');
    return saved ? JSON.parse(saved) : null;
  });

  const login = (email: string, _password: string) => {
    // Mock login
    const mockUser: User = {
      id: '1',
      name: email.includes('admin') ? 'Administrator' : 'User',
      email,
      role: email.includes('admin') ? 'admin' : email.includes('donor') ? 'donor' : 'receiver',
    };
    setUser(mockUser);
    localStorage.setItem('bbms_user', JSON.stringify(mockUser));
    return true;
  };

  const signup = (name: string, email: string, _password: string, role: UserRole) => {
    const mockUser: User = { id: Date.now().toString(), name, email, role };
    setUser(mockUser);
    localStorage.setItem('bbms_user', JSON.stringify(mockUser));
    return true;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('bbms_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
