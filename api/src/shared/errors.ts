/** Erro previsto pela regra de negócio. O tratador de erros devolve `status` + `mensagem` ao cliente. */
export class AppError extends Error {
  constructor(
    public readonly mensagem: string,
    public readonly status: number = 400,
  ) {
    super(mensagem);
  }
}
