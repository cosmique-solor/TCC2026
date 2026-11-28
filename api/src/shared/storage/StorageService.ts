export interface ArquivoParaSalvar {
  buffer: Buffer;
  extensao: ".mp3" | ".mp4";
}

export interface ArquivoSalvo {
  /** Identificador interno, usado para apagar depois. */
  chave: string;
  /** Endereço que o front usa em <audio>/<video>. */
  url: string;
}

/** Contrato único de armazenamento. Trocar o serviço = criar outra classe que implementa isto. */
export interface StorageService {
  salvarArquivo(arquivo: ArquivoParaSalvar): Promise<ArquivoSalvo>;
  removerArquivo(chave: string): Promise<void>;
}
