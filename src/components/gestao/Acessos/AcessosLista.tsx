import type { UsuarioAcesso } from "../../../Services/GestaoAcessosService";
import { managedUserClaims } from "../../../Services/GestaoAcessosService";

interface Props {
    usuarios: UsuarioAcesso[];
    onVisualizar: (usuario: UsuarioAcesso) => void;
}

function resumirAcessos(claims: string[]): string {
    const managedClaims = claims
        .filter((claim) => claim !== "MAN")
        .map((claim) => (
            claim === "AD"
                ? "Adição de registros de sinistros"
                : managedUserClaims.find((item) => item.value === claim)?.label ?? claim
        ))
        .filter((claim, index, list) => list.indexOf(claim) === index);

    return managedClaims.length > 0 ? managedClaims.join(", ") : "Nenhum acesso informado";
}

export function AcessosLista({ usuarios, onVisualizar }: Props) {
    if (usuarios.length === 0) {
        return <p className="accesses-empty">Nenhum usuário encontrado.</p>;
    }

    return (
        <div className="accesses-user-list">
            {usuarios.map((usuario) => (
                <article className="accesses-user-card" key={usuario.id}>
                    <div className="accesses-user-summary">
                        <h2>{usuario.name}</h2>
                        <p>{resumirAcessos(usuario.claims)}</p>
                    </div>
                    <button
                        className="accesses-button accesses-button-primary"
                        type="button"
                        onClick={() => onVisualizar(usuario)}
                    >
                        Visualizar informações
                    </button>
                </article>
            ))}
        </div>
    );
}
