import { useEffect, useState } from "react";
import { AuthContext } from "./AuthContext";
import { parseClaims, parseUserId } from "./parseClaims";

import type { ReactNode } from "react";
import type { AuthState } from "./AuthTypes";

interface Props {
    children: ReactNode;
}

export function AuthProvider({ children }: Props) {

    const [auth, setAuth] = useState<AuthState>({
        token: null,
        userId: null,
        permissions: null
    });
    const [loading, setLoading] = useState(true);

    function login(token: string, userId?: string) {
        const permissions = parseClaims(token);
        const resolvedUserId = userId?.trim() || parseUserId(token);

        setAuth({ token, userId: resolvedUserId, permissions });
        localStorage.setItem("authToken", token);
        if (resolvedUserId) {
            localStorage.setItem("authUserId", resolvedUserId);
        } else {
            localStorage.removeItem("authUserId");
        }
    }

    function logout() {
        localStorage.removeItem("authToken");
        localStorage.removeItem("authUserId");
        setAuth({ token: null, userId: null, permissions: null });
    }

    const isAuthenticated = !!auth.token;

    useEffect(() => {
        const token = localStorage.getItem("authToken");
        if (token) login(token, localStorage.getItem("authUserId") ?? undefined);
        setLoading(false);
    }, []);

    return (
        <AuthContext.Provider value={{
            ...auth,
            loading,
            login,
            logout,
            isAuthenticated,
        }}>
            {children}
        </AuthContext.Provider>
    );
}
