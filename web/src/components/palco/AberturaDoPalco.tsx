import { Tocar } from "../Icones";

interface Props {
  titulo: string;
  artista: string;
  introMs: number;
  aoComecar: () => void;
  aoVoltar: () => void;
}

/** O navegador só deixa tocar depois de um clique; por isso a apresentação começa por aqui. */
export function AberturaDoPalco({ titulo, artista, introMs, aoComecar, aoVoltar }: Props) {
  return (
    <div className="sobreposicao">
      <div className="cartao-palco vidro-escuro">
        <p className="rotulo-palco">Tudo pronto</p>
        <h2>{titulo}</h2>
        <p className="artista-palco">{artista || "Artista desconhecido"}</p>
        {introMs > 0 && <p className="nota-palco">A letra entra depois de {Math.round(introMs / 1000)} segundos de introdução.</p>}
        <button type="button" className="orbe-tocar" onClick={aoComecar} aria-label="Começar a cantar" autoFocus>
          <Tocar tamanho={34} />
        </button>
        <button type="button" className="btn" onClick={aoVoltar}>
          Voltar à biblioteca
        </button>
      </div>
    </div>
  );
}
