const translations: [RegExp, string][] = [
    [
        /Passwords must have at least one non alphanumeric character\.?/gi,
        "A senha deve conter pelo menos um caractere não alfanumérico.",
    ],
    [
        /Passwords must have at least one digit \('0'-'9'\)\.?/gi,
        "A senha deve conter pelo menos um número.",
    ],
    [
        /Passwords must have at least one uppercase \('A'-'Z'\)\.?/gi,
        "A senha deve conter pelo menos uma letra maiúscula.",
    ],
    [
        /Passwords must have at least one lowercase \('a'-'z'\)\.?/gi,
        "A senha deve conter pelo menos uma letra minúscula.",
    ],
    [
        /Passwords must be at least (\d+) characters\.?/gi,
        "A senha deve ter pelo menos $1 caracteres.",
    ],
    [
        /Passwords must be no more than (\d+) characters\.?/gi,
        "A senha deve ter no máximo $1 caracteres.",
    ],
    [
        /Passwords must contain at least (\d+) unique characters?\.?/gi,
        "A senha deve conter pelo menos $1 caracteres diferentes.",
    ],
    [
        /Email '([^']*)' is already taken\.?/gi,
        "Este e-mail já está cadastrado.",
    ],
    [
        /Username '([^']*)' is already taken\.?/gi,
        "Este nome de usuário já está em uso.",
    ],
    [
        /Username '([^']*)' is invalid, can only contain letters or digits\.?/gi,
        "O servidor rejeitou o nome informado ('$1') por conter caracteres não aceitos.",
    ],
    [
        /^Network Error$/gi,
        "Não foi possível conectar à API. Verifique sua conexão e tente novamente.",
    ],
    [
        /^timeout of \d+ms exceeded$/gi,
        "A solicitação excedeu o tempo limite. Tente novamente.",
    ],
    [
        /^Request failed with status code (\d+)$/gi,
        "A API retornou um erro (HTTP $1). Tente novamente.",
    ],
];

export function translateApiMessage(message: string): string {
    return translations.reduce(
        (translated, [pattern, replacement]) => translated.replace(pattern, replacement),
        message,
    );
}
