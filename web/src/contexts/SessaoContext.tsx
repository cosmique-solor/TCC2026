import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { Sessao } from "../types/api";

const CHAVE_DA_SESSAO = "karaoke.sessao";

function ehSessao(valor: unknown): valor is Sessao {
  if (typeof valor !== "object" || valor === null) return false;
  if (!("token" in valor) || typeof valor.token !== "string") return false;
  if (!("usuario" in valor) || typeof valor.usuario !== "object" || valor.usuario === null) return false;
  return "id" in valor.usuario && "nome" in valor.usuario && typeof valor.usuario.nome === "string";
}

function lerSessaoSalva(): Sessao | null {
  try {
    const bruto = localStorage.getItem(CHAVE_DA_SESSAO);
    if (!bruto) return null;
    const dados: unknown = JSON.parse(bruto);
    return ehSessao(dados) ? dados : null;
  } catch {
    return null;
  }
}

interface ValorDaSessao {
  sessao: Sessao | null;
  iniciarSessao: (sessao: Sessao) => void;
  encerrarSessao: () => void;
}

const ContextoDaSessao = createContext<ValorDaSessao | null>(null);

export function SessaoProvider({ children }: { children: ReactNode }) {
  const [sessao, setSessao] = useState<Sessao | null>(lerSessaoSalva);

  const iniciarSessao = useCallback((nova: Sessao) => {
    localStorage.setItem(CHAVE_DA_SESSAO, JSON.stringify(nova));
    setSessao(nova);
  }, []);

  // Logout com JWT = esquecer o token aqui no navegador.
  const encerrarSessao = useCallback(() => {
    localStorage.removeItem(CHAVE_DA_SESSAO);
    setSessao(null);
  }, []);

  const valor = useMemo(() => ({ sessao, iniciarSessao, encerrarSessao }), [sessao, iniciarSessao, encerrarSessao]);
  return <ContextoDaSessao.Provider value={valor}>{children}</ContextoDaSessao.Provider>;
}

export function useSessao(): ValorDaSessao {
  const valor = useContext(ContextoDaSessao);
  if (!valor) throw new Error("useSessao precisa estar dentro de <SessaoProvider>.");
  return valor;
}

/** Para telas que só existem com login: devolve a sessão garantida (nunca null). */
export function useSessaoAtiva(): { sessao: Sessao; encerrarSessao: () => void } {
  const { sessao, encerrarSessao } = useSessao();
  if (!sessao) throw new Error("Tela protegida aberta sem sessão.");
  return { sessao, encerrarSessao };
}
