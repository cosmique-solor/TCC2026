import { useState, type FormEvent } from "react";
import { ErroDaApi } from "../api/cliente";
import { cadastrarUsuario, entrarComEmailESenha } from "../api/usuarios";
import { NotaMusical } from "../components/Icones";
import { useSessao } from "../contexts/SessaoContext";
import { useInclinacao } from "../hooks/useInclinacao";

type Modo = "entrar" | "cadastro";

export function Entrar() {
  const { iniciarSessao } = useSessao();
  const [modo, setModo] = useState<Modo>("entrar");
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const inclinacao = useInclinacao<HTMLDivElement>(4);

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro(null);
    setEnviando(true);
    try {
      const sessao = modo === "entrar" ? await entrarComEmailESenha({ email, senha }) : await cadastrarUsuario({ nome, email, senha });
      iniciarSessao(sessao);
    } catch (falha) {
      setErro(falha instanceof ErroDaApi ? falha.message : "Algo deu errado. Tente novamente.");
      setEnviando(false);
    }
  }

  return (
    <main className="entrar">
      <div className="entrar-3d" ref={inclinacao}>
        <section className="vidro cartao-entrar">
          <div className="entrar-logo">
            <span className="orb grande" aria-hidden="true">
              <NotaMusical tamanho={38} />
            </span>
            <h1 className="titulo-vidro">Live Karaoke Singer</h1>
            <p>Seu karaokê, com a sua música, a sua letra e o seu estilo.</p>
          </div>

          <div className="abas" role="group" aria-label="Entrar ou criar conta">
            <button type="button" className="btn" aria-pressed={modo === "entrar"} onClick={() => setModo("entrar")}>
              Entrar
            </button>
            <button type="button" className="btn" aria-pressed={modo === "cadastro"} onClick={() => setModo("cadastro")}>
              Criar conta
            </button>
          </div>

          <form className="conteudo-claro" onSubmit={enviar}>
            {modo === "cadastro" && (
              <label className="campo">
                Nome
                <input value={nome} onChange={(e) => setNome(e.target.value)} autoComplete="name" required minLength={2} maxLength={80} />
              </label>
            )}
            <label className="campo">
              E-mail
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
            </label>
            <label className="campo">
              Senha
              <input
                type="password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                autoComplete={modo === "entrar" ? "current-password" : "new-password"}
                required
                minLength={modo === "cadastro" ? 8 : 1}
              />
              {modo === "cadastro" && <small className="ajuda">Pelo menos 8 caracteres.</small>}
            </label>
            {erro && (
              <p role="alert" className="erro">
                {erro}
              </p>
            )}
            <button type="submit" className="btn principal largo" disabled={enviando}>
              {enviando ? "Aguarde…" : modo === "entrar" ? "Entrar" : "Criar conta"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
