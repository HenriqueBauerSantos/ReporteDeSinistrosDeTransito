import { jwtDecode } from "jwt-decode";
import type { UserPermissions, DecodedToken } from "./AuthTypes";

export function parseClaims(token: string): UserPermissions {
    const decoded = jwtDecode<DecodedToken>(token);

    const permissions: UserPermissions = {};

    for (const key in decoded) {
        const value = decoded[key];

        if (typeof value === "string" && (value.includes(",") || key === "Sinistros")) {
            permissions[key] = value.split(",").map((claim) => claim.trim()).filter(Boolean);
        }
    }

    return permissions;
}

export function parseUserId(token: string): string | null {
    const decoded = jwtDecode<DecodedToken>(token);
    const identifiers = [
        decoded.sub,
        decoded.nameid,
        decoded.nameidentifier,
        decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"],
        decoded["http://schemas.microsoft.com/ws/2008/06/identity/claims/primarysid"],
    ];

    return identifiers.find(
        (identifier): identifier is string => typeof identifier === "string" && identifier.trim().length > 0,
    )?.trim() ?? null;
}
