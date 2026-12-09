import { HttpErrorResponse } from '@angular/common/http';

/** Converte erros HTTP em mensagens amigáveis em português. */
export function apiErrorMessage(err: unknown, baseUrl: string): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) {
      return `Não foi possível conectar à API (${baseUrl}). Verifique se ela está rodando e o endereço na aba Perfil.`;
    }
    // O ExceptionMiddleware da API devolve { error: "mensagem" }
    const msg = (err.error as { error?: string } | null)?.error;
    if (msg) return msg;
    if (err.status === 404) return 'Registro não encontrado.';
    return `Erro ${err.status} ao comunicar com a API.`;
  }
  return (err as Error)?.message ?? 'Erro inesperado.';
}
