import { computed, Injectable, signal } from '@angular/core';
import { MOCK_USERS, MockUser } from '../data/mock-users';

export interface AuthUser {
  name: string;
  email: string;
}

const USERS_KEY = 'gh.mobile.users';
const SESSION_KEY = 'gh.mobile.session';

/** Simula um atraso de rede para deixar o fluxo mais realista. */
const fakeDelay = (ms = 600) => new Promise(resolve => setTimeout(resolve, ms));

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly _user = signal<AuthUser | null>(this.read<AuthUser | null>(SESSION_KEY, null));

  readonly user = this._user.asReadonly();
  readonly isAuthenticated = computed(() => this._user() !== null);

  async login(email: string, password: string): Promise<void> {
    await fakeDelay();
    const normalized = email.trim().toLowerCase();
    const user = this.allUsers().find(u => u.email === normalized);

    if (!user || user.password !== password) {
      throw new Error('E-mail ou senha inválidos.');
    }
    this.startSession(user);
  }

  async register(name: string, email: string, password: string): Promise<void> {
    await fakeDelay();
    const normalized = email.trim().toLowerCase();

    if (this.allUsers().some(u => u.email === normalized)) {
      throw new Error('Já existe uma conta com este e-mail.');
    }

    const user: MockUser = { name: name.trim(), email: normalized, password };
    this.write(USERS_KEY, [...this.registeredUsers(), user]);
    this.startSession(user);
  }

  logout(): void {
    localStorage.removeItem(SESSION_KEY);
    this._user.set(null);
  }

  private startSession({ name, email }: MockUser): void {
    const session: AuthUser = { name, email };
    this.write(SESSION_KEY, session);
    this._user.set(session);
  }

  private allUsers(): MockUser[] {
    return [...MOCK_USERS, ...this.registeredUsers()];
  }

  private registeredUsers(): MockUser[] {
    return this.read<MockUser[]>(USERS_KEY, []);
  }

  private read<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  }

  private write(key: string, value: unknown): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* armazenamento indisponível: segue só em memória */
    }
  }
}
