interface Props {
  tamanho?: number;
}
const base = (t: number) => ({ width: t, height: t, viewBox: "0 0 24 24", "aria-hidden": true as const, focusable: false as const });

export const NotaMusical = ({ tamanho = 26 }: Props) => (
  <svg {...base(tamanho)} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 18V5l11-2v13" />
    <circle cx="6.5" cy="18" r="2.5" />
    <circle cx="17.5" cy="16" r="2.5" />
  </svg>
);
export const Lupa = ({ tamanho = 16 }: Props) => (
  <svg {...base(tamanho)} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="M15.5 15.5 21 21" />
  </svg>
);
export const Tocar = ({ tamanho = 24 }: Props) => (
  <svg {...base(tamanho)} fill="currentColor">
    <path d="M7 4.5v15l13-7.5z" />
  </svg>
);
export const Pausar = ({ tamanho = 24 }: Props) => (
  <svg {...base(tamanho)} fill="currentColor">
    <rect x="6" y="4.5" width="4.4" height="15" rx="1" />
    <rect x="13.6" y="4.5" width="4.4" height="15" rx="1" />
  </svg>
);
export const TelaCheia = ({ tamanho = 18 }: Props) => (
  <svg {...base(tamanho)} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
  </svg>
);
export const SetaEsquerda = ({ tamanho = 18 }: Props) => (
  <svg {...base(tamanho)} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="m15 5-7 7 7 7" />
  </svg>
);
export const SetaDireita = ({ tamanho = 18 }: Props) => (
  <svg {...base(tamanho)} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="m9 5 7 7-7 7" />
  </svg>
);
