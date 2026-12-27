import { path } from "./details";
export const endpoint = path + "/api";
export async function send(data: object) {
  const file = data instanceof FormData;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: file ? {} : { "Content-Type": "application/json" },
    body: file ? data : JSON.stringify(data),
  });
  if (!response.ok)
    throw Error(
      (await response.json().catch(() => null))?.error ||
        "Não foi possível salvar. Tente novamente.",
    );
}
