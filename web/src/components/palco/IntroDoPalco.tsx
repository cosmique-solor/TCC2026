const RAIO = 54;
const CIRCUNFERENCIA = 2 * Math.PI * RAIO;

interface Props {
  titulo: string;
  artista: string;
  restanteMs: number;
  totalMs: number;
  primeiraLinha: string | null;
}

/** Os primeiros 15 s da música, sem letra: contagem regressiva até a primeira linha entrar. */
export function IntroDoPalco({ titulo, artista, restanteMs, totalMs, primeiraLinha }: Props) {
  const fracao = Math.min(1, Math.max(0, restanteMs / totalMs));
  return (
    <div className="intro" data-saindo={restanteMs < 500}>
      <div className="cartao-palco vidro-escuro intro-cartao">
        <p className="rotulo-palco">Prepare-se</p>
        <div className="contagem">
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle className="anel-fundo" cx="60" cy="60" r={RAIO} />
            <circle
              className="anel brilho"
              cx="60"
              cy="60"
              r={RAIO}
              strokeDasharray={CIRCUNFERENCIA}
              strokeDashoffset={CIRCUNFERENCIA * (1 - fracao)}
              transform="rotate(-90 60 60)"
            />
            <circle
              className="anel"
              cx="60"
              cy="60"
              r={RAIO}
              strokeDasharray={CIRCUNFERENCIA}
              strokeDashoffset={CIRCUNFERENCIA * (1 - fracao)}
              transform="rotate(-90 60 60)"
            />
          </svg>
          <span className="contagem-numero" role="timer" aria-label={`${Math.ceil(restanteMs / 1000)} segundos para a letra`}>
            {Math.ceil(restanteMs / 1000)}
          </span>
        </div>
        <h2>{titulo}</h2>
        <p className="artista-palco">{artista || "Artista desconhecido"}</p>
        {primeiraLinha && <p className="nota-palco">Primeira linha: “{primeiraLinha}”</p>}
      </div>
    </div>
  );
}
