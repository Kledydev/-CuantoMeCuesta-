"use client";

import { createContext, useContext } from "react";
import type { Profile } from "@/types";

export interface SessionUser {
  id: string;
  email: string | null;
}

interface AuthContextValue {
  user: SessionUser | null;
  profile: Profile | null;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  profile: null,
});

export function AuthProvider({
  user,
  profile,
  children,
}: AuthContextValue & { children: React.ReactNode }) {
  return (
    <AuthContext.Provider value={{ user, profile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
