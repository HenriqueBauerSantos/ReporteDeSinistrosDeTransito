import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    Api,
    getApiErrorMessage,
    getApiResponseData,
    type CustomResponse,
} from "../../Services/Api.ts";
import { useAuth } from "../../Auth/useAuth.ts";
import "./Index.css"

type LoginResponseData = {
    accessToken: string;
    expiresIn: number;
    userToken: {
        id: string;
        name: string;
        email: string;
        claims: unknown;
    };
};

export function LoginPage() {
    const { login } = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const navigate = useNavigate();

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (isSubmitting) return;

        setErrorMessage("");
        setIsSubmitting(true);

        try {
            const response = await Api.post<CustomResponse<LoginResponseData>>("/api/entrar", {
                email,
                password
            });

            const loginData = getApiResponseData(response.data, "Não foi possível entrar.");
            if (!loginData.accessToken) {
                throw new Error("A API não retornou um token de acesso.");
            }

            login(loginData.accessToken, loginData.userToken?.id);
            navigate("/sobre", { replace: true });
        } catch (err: unknown) {
            setErrorMessage(getApiErrorMessage(err, "Erro inesperado. Tente novamente."));
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div className="login-container">
            <div className="login-card">
                <h2 className="page-title">Entrar</h2>

                {errorMessage && <p className="error-text">{errorMessage}</p>}

                <form onSubmit={handleSubmit} aria-busy={isSubmitting}>
                    <input
                        type="email"
                        placeholder="E-mail"
                        value={email}
                        disabled={isSubmitting}
                        onChange={(e) => setEmail(e.target.value)}
                    />

                    <input
                        type="password"
                        placeholder="Senha"
                        value={password}
                        disabled={isSubmitting}
                        onChange={(e) => setPassword(e.target.value)}
                    />

                    <button type="submit" disabled={isSubmitting}>
                        {isSubmitting && <span className="login-spinner" aria-hidden="true" />}
                        {isSubmitting ? "Entrando..." : "Entrar"}
                    </button>
                </form>

                <Link
                    to="/criar-conta"
                    className="auth-link-button"
                    aria-disabled={isSubmitting}
                    onClick={(event) => {
                        if (isSubmitting) event.preventDefault();
                    }}
                >
                    Criar conta
                </Link>
            </div>
        </div>
    );
}
