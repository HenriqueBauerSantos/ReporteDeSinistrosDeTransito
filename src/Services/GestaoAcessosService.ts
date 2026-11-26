import Api, { getApiResponseData, getApiResponseList, type CustomResponse } from "./Api";

export const managedUserClaims = [
    { value: "visaoTotal", label: "Visão total dos registros de sinistros" },
    { value: "editar", label: "Editar registros de sinistros" },
    { value: "excluir", label: "Pode solicitar exclusão de registros de sinistros" },
    { value: "confirmaExclusao", label: "Pode confirmar a exclusão de registros de sinistros" },
] as const;

export type ManagedUserClaim = (typeof managedUserClaims)[number]["value"];

export interface UsuarioAcesso {
    id: string;
    name: string;
    email: string;
    claims: string[];
}

interface UsuarioClaimsAtualizadas {
    id: string;
    claims: string[];
}

function isStringArray(value: unknown): value is string[] {
    return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isUsuarioAcesso(value: unknown): value is UsuarioAcesso {
    if (!value || typeof value !== "object") return false;

    const usuario = value as Record<string, unknown>;
    return typeof usuario.id === "string"
        && typeof usuario.name === "string"
        && typeof usuario.email === "string"
        && isStringArray(usuario.claims);
}

export async function listarUsuarios(
    signal?: AbortSignal,
): Promise<UsuarioAcesso[]> {
    const response = await Api.get<CustomResponse<UsuarioAcesso[]>>(
        "/api/usuarios",
        { signal },
    );
    const usuarios = getApiResponseList(
        response.data,
        "Não foi possível carregar os usuários.",
    );

    if (!usuarios.every(isUsuarioAcesso)) {
        throw new Error("A API retornou usuários em um formato inválido.");
    }

    return usuarios;
}

export async function atualizarClaimsUsuario(
    id: string,
    claims: ManagedUserClaim[],
): Promise<UsuarioClaimsAtualizadas> {
    const response = await Api.put<CustomResponse<UsuarioClaimsAtualizadas>>(
        "/api/usuarios/claims",
        { id, claims },
    );
    const usuario = getApiResponseData(
        response.data,
        "Não foi possível atualizar os acessos do usuário.",
    );

    if (
        !usuario
        || usuario.id !== id
        || !isStringArray(usuario.claims)
    ) {
        throw new Error("A API retornou os acessos atualizados em um formato inválido.");
    }

    return usuario;
}
