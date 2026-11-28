import type { CSSProperties } from "react";

/** Estilo que aceita variáveis CSS (`--nome`), usadas para animar com CSS sem recalcular tudo no React. */
export type EstiloCss = CSSProperties & { [variavel: `--${string}`]: string | number };
