import {
    managedUserClaims,
    type ManagedUserClaim,
    type UsuarioAcesso,
} from "../../../Services/GestaoAcessosService";

interface Props {
    usuario: UsuarioAcesso;
    selectedClaims: ManagedUserClaim[];
    saving: boolean;
    error: string | null;
    successMessage: string | null;
    onClaimsChange: (claim: ManagedUserClaim, checked: boolean) => void;
    onSave: () => void;
    onBack: () => void;
}

export function UsuarioAcessosEditor({
    usuario,
    selectedClaims,
    saving,
    error,
    successMessage,
    onClaimsChange,
    onSave,
    onBack,
}: Props) {
    return (
        <section className="accesses-editor" aria-labelledby="accesses-editor-title">
            <h1 id="accesses-editor-title">Informações do usuário</h1>
            <dl className="accesses-user-details">
                <div>
                    <dt>Nome</dt>
                    <dd>{usuario.name}</dd>
                </div>
                <div>
                    <dt>E-mail</dt>
                    <dd>{usuario.email}</dd>
                </div>
            </dl>

            <fieldset className="accesses-permissions">
                <legend>Acessos gerenciáveis</legend>
                {managedUserClaims.map(({ value, label }) => (
                    <label className="accesses-permission-option" key={value}>
                        <input
                            type="checkbox"
                            checked={selectedClaims.includes(value)}
                            disabled={saving}
                            onChange={(event) => onClaimsChange(value, event.target.checked)}
                        />
                        <span>{label}</span>
                    </label>
                ))}
            </fieldset>
            <p className="accesses-session-note">
                As alterações afetam novos tokens. Para que as permissões atualizadas apareçam na sessão,
                o usuário precisa autenticar novamente.
            </p>

            {error && <p className="accesses-error" role="alert">{error}</p>}
            {successMessage && <p className="accesses-success" role="status">{successMessage}</p>}

            <div className="accesses-editor-actions">
                <button
                    className="accesses-button accesses-button-secondary"
                    type="button"
                    onClick={onBack}
                    disabled={saving}
                >
                    Voltar
                </button>
                <button
                    className="accesses-button accesses-button-primary"
                    type="button"
                    onClick={onSave}
                    disabled={saving}
                >
                    {saving ? "Salvando..." : "Confirmar alterações"}
                </button>
            </div>
        </section>
    );
}
