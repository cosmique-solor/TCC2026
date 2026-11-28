import { NotaMusical } from "./Icones";

export function CabecalhoAero({ nome, aoSair }: { nome: string; aoSair: () => void }) {
  return (
    <header className="barra">
      <div className="marca">
        <span className="orb" aria-hidden="true">
          <NotaMusical tamanho={20} />
        </span>
        <span className="marca-texto">Live Karaoke Singer</span>
      </div>
      <div className="barra-usuario">
        <span>
          Olá, <b>{nome}</b>
        </span>
        <button type="button" className="btn" onClick={aoSair}>
          Sair
        </button>
      </div>
    </header>
  );
}
