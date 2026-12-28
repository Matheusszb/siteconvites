type Failure = { status?: number; code?: string };

export function loginFailure(
  stage: "auth" | "profile" | "access" | "request" | "cookie",
  failure: Failure = {},
  edgeSpaces = false,
) {
  const { status, code } = failure;
  // Only fixed categories and HTTP status. SDK messages may include user data.
  function classify() {
    if (stage === "access") return "inactive_or_missing";
    if (stage === "cookie") return "cookie";
    if (status === 429) return "rate_limit";
    if (status === 0) return "connection";
    if (code === "invalid_credentials") return "credentials";
    return "unavailable";
  }
  const reason = classify();
  console.warn("[login]", { stage, reason, status });
  switch (reason) {
    case "cookie":
      return {
        error:
          "Não foi possível guardar a sessão. Permita cookies e tente novamente.",
      };
    case "credentials":
      return {
        error: edgeSpaces
          ? "Há espaços no início ou no fim da senha. Confira a senha e tente novamente."
          : "Usuário, e-mail ou senha incorretos. Confira os dados e tente novamente.",
      };
    case "rate_limit":
      return {
        error:
          "Muitas tentativas. Aguarde alguns minutos antes de entrar novamente.",
      };
    case "connection":
      return {
        error: "Falha de conexão com o serviço de acesso. Tente novamente.",
      };
    case "inactive_or_missing":
      return {
        error: "Entre em contato com o suporte para revisar o acesso da conta.",
      };
    default:
      return {
        error: "Serviço de acesso indisponível. Tente novamente em instantes.",
      };
  }
}
