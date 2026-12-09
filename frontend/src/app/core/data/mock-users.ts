/**
 * Dados mockados (falsos) usados nesta primeira versão.
 * Não há backend: os usuários ficam em memória + localStorage.
 */
export interface MockUser {
  name: string;
  email: string;
  password: string;
}

export const MOCK_USERS: MockUser[] = [
  { name: 'Usuário Demo', email: 'demo@goodhamburger.com', password: '123456' },
];
