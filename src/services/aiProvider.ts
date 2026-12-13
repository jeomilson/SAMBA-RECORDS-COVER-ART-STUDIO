export type AIEditRequest = {
  prompt: string;
  imageDataUrl?: string;
  style?: string;
};

export type AIProviderStatus = {
  mode: 'local-only' | 'hybrid-ready';
  configured: boolean;
  message: string;
};

/**
 * Hybrid boundary:
 * - Local canvas editing is available without API keys.
 * - A future server endpoint can call a hosted image model.
 * - Never place provider secrets in VITE_ variables or browser code.
 */
export function getAIProviderStatus(): AIProviderStatus {
  const endpoint = import.meta.env.VITE_AI_API_URL as string | undefined;
  return endpoint
    ? { mode: 'hybrid-ready', configured: true, message: 'Endpoint de IA configurado. A ligação do fornecedor deve ser feita no servidor.' }
    : { mode: 'local-only', configured: false, message: 'Editor local activo. IA online ainda não configurada; não é necessário pagar nesta fase.' };
}

export async function requestAICover(_request: AIEditRequest): Promise<never> {
  const endpoint = import.meta.env.VITE_AI_API_URL as string | undefined;
  if (!endpoint) {
    throw new Error('Motor de IA online não configurado. Usa o editor local ou configura um endpoint seguro no servidor.');
  }
  throw new Error('O endpoint está definido, mas o adaptador do fornecedor ainda precisa de implementação no servidor. Não foi enviada nenhuma imagem.');
}