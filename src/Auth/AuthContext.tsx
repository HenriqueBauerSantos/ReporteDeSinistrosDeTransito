import { createContext } from "react";
import type { UserPermissions } from "./AuthTypes";

interface AuthContextValue {
    token: string | null;
    userId: string | null;
    permissions: UserPermissions | null;
    loading: boolean;
    login: (token: string, userId?: string) => void;
    logout: () => void;
    isAuthenticated: boolean;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);
