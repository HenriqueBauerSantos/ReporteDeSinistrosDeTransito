import { useEffect, useState } from "react";
import axios from "axios";
import {
    atualizarClaimsUsuario,
    listarUsuarios,
    managedUserClaims,
    type ManagedUserClaim,
    type UsuarioAcesso,
} from "../../../Services/GestaoAcessosService";
import { getApiErrorMessage } from "../../../Services/Api";
import { useAuth } from "../../../Auth/useAuth";
import { AcessosLista } from "./AcessosLista";
import { UsuarioAcessosEditor } from "./UsuarioAcessosEditor";
import "./Index.css";

const managedClaimValues = new Set<string>(managedUserClaims.map(({ value }) => value));
const claimsNaoListaveis = ["MAN"];

function isManagedClaim(claim: string): claim is ManagedUserClaim {
    return managedClaimValues.has(claim);
}

function getManagedClaims(claims: string[]): ManagedUserClaim[] {
    return managedUserClaims
        .filter(({ value }) => claims.includes(value))
        .map(({ value }) => value);
}

export function Acessos() {
    const { userId } = useAuth();
    const [usuarios, setUsuarios] = useState<UsuarioAcesso[]>([]);
    const [selectedUser, setSelectedUser] = useState<UsuarioAcesso | null>(null);
    const [selectedClaims, setSelectedClaims] = useState<ManagedUserClaim[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [editorError, setEditorError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        let isCurrentRequest = true;

        setLoading(true);
        setLoadError(null);
        if (!userId) {
            setLoadError("Não foi possível identificar o usuário logado. Saia e entre novamente.");
            setLoading(false);
            return () => {
                isCurrentRequest = false;
                controller.abort();
            };
        }

        listarUsuarios(controller.signal)
            .then((data) => {
                if (isCurrentRequest) {
                    setUsuarios(data.filter((usuario) => (
                        usuario.id !== userId
                        && !claimsNaoListaveis.some((claim) => usuario.claims.includes(claim))
                    )));
                }
            })
            .catch((error: unknown) => {
                if (isCurrentRequest && !axios.isCancel(error)) {
                    setLoadError(getApiErrorMessage(error, "Não foi possível carregar os usuários."));
                }
            })
            .finally(() => {
                if (isCurrentRequest) setLoading(false);
            });

        return () => {
            isCurrentRequest = false;
            controller.abort();
        };
    }, [reloadKey, userId]);

    function visualizarUsuario(usuario: UsuarioAcesso) {
        setSelectedUser(usuario);
        setSelectedClaims(getManagedClaims(usuario.claims));
        setEditorError(null);
        setSuccessMessage(null);
    }

    function voltarParaLista() {
        setSelectedUser(null);
        setEditorError(null);
        setSuccessMessage(null);
    }

    function alterarClaim(claim: ManagedUserClaim, checked: boolean) {
        setSelectedClaims((currentClaims) => (
            checked
                ? [...new Set([...currentClaims, claim])]
                : currentClaims.filter((currentClaim) => currentClaim !== claim)
        ));
        setEditorError(null);
        setSuccessMessage(null);
    }

    async function confirmarAlteracoes() {
        if (!selectedUser) return;

        setSaving(true);
        setEditorError(null);
        setSuccessMessage(null);

        try {
            const result = await atualizarClaimsUsuario(selectedUser.id, selectedClaims);
            const updatedManagedClaims = getManagedClaims(result.claims);
            const unmanagedClaims = selectedUser.claims.filter((claim) => !isManagedClaim(claim));
            const updatedUser = {
                ...selectedUser,
                claims: [...unmanagedClaims, ...updatedManagedClaims],
            };

            setUsuarios((currentUsers) => currentUsers.map((usuario) => (
                usuario.id === updatedUser.id ? updatedUser : usuario
            )));
            setSelectedUser(updatedUser);
            setSelectedClaims(updatedManagedClaims);
            setSuccessMessage("Acessos atualizados com sucesso.");
        } catch (error) {
            setEditorError(getApiErrorMessage(error, "Não foi possível atualizar os acessos."));
        } finally {
            setSaving(false);
        }
    }

    return (
        <main className="accesses-page">
            <h1 className="page-title">Acessos</h1>

            {selectedUser ? (
                <UsuarioAcessosEditor
                    usuario={selectedUser}
                    selectedClaims={selectedClaims}
                    saving={saving}
                    error={editorError}
                    successMessage={successMessage}
                    onClaimsChange={alterarClaim}
                    onSave={confirmarAlteracoes}
                    onBack={voltarParaLista}
                />
            ) : (
                <>
                    {loading && <p className="accesses-status" role="status">Carregando usuários...</p>}
                    {loadError && (
                        <div className="accesses-error" role="alert">
                            <p>{loadError}</p>
                            <button
                                className="accesses-button accesses-button-secondary"
                                type="button"
                                onClick={() => setReloadKey((key) => key + 1)}
                            >
                                Tentar novamente
                            </button>
                        </div>
                    )}
                    {!loading && !loadError && (
                        <AcessosLista usuarios={usuarios} onVisualizar={visualizarUsuario} />
                    )}
                </>
            )}
        </main>
    );
}
