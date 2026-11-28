const enderecoConfigurado: unknown = import.meta.env.VITE_API_URL;
export const URL_DA_API: string =
  typeof enderecoConfigurado === "string" && enderecoConfigurado !== "" ? enderecoConfigurado : "http://localhost:3333";

/** Erro devolvido pela API (ou falha de rede, com status 0). A mensagem já está em português e pronta para a tela. */
export class ErroDaApi extends Error {
  constructor(
    mensagem: string,
    public readonly status: number,
  ) {
    super(mensagem);
  }
}

export function extrairMensagem(dados: unknown): string {
  if (typeof dados === "object" && dados !== null) {
    if ("detalhes" in dados && Array.isArray(dados.detalhes)) {
      const mensagens = dados.detalhes.flatMap((d: unknown) =>
        typeof d === "object" && d !== null && "mensagem" in d && typeof d.mensagem === "string" ? [d.mensagem] : [],
      );
      if (mensagens.length > 0) return mensagens.join(" ");
    }
    if ("erro" in dados && typeof dados.erro === "string") return dados.erro;
  }
  return "Algo deu errado. Tente novamente.";
}

export function lerJsonSeguro(texto: string): unknown {
  try {
    return JSON.parse(texto);
  } catch {
    return null;
  }
}

interface Opcoes {
  metodo?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  corpo?: Record<string, unknown>;
  token?: string;
}

/** Único lugar do front que chama `fetch`. Os tipos de resposta (<T>) são o contrato com a API. */
export async function requisitar<T>(caminho: string, { metodo = "GET", corpo, token }: Opcoes = {}): Promise<T> {
  const cabecalhos: Record<string, string> = {};
  if (token) cabecalhos["authorization"] = `Bearer ${token}`;
  if (corpo) cabecalhos["content-type"] = "application/json";

  let resposta: Response;
  try {
    resposta = await fetch(`${URL_DA_API}${caminho}`, {
      method: metodo,
      headers: cabecalhos,
      body: corpo ? JSON.stringify(corpo) : null,
    });
  } catch {
    throw new ErroDaApi("Não foi possível falar com o servidor. Verifique sua conexão.", 0);
  }

  if (resposta.status === 204) return undefined as T;
  const dados = lerJsonSeguro(await resposta.text());
  if (!resposta.ok) throw new ErroDaApi(extrairMensagem(dados), resposta.status);
  return dados as T;
}
