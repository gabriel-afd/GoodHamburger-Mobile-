import { Injectable, signal } from '@angular/core';
import { environment } from '../../../environments/environment';
import { readJson, writeJson } from '../services/storage';

const KEY = 'gh.mobile.apiUrl';

/**
 * Endereço da API .NET. No navegador o padrão (localhost) funciona;
 * no celular é preciso trocar para o IP do computador, ex.: http://192.168.0.10:5247/api
 */
@Injectable({ providedIn: 'root' })
export class ApiConfigService {
  readonly baseUrl = signal<string>(readJson(KEY, environment.apiUrl));

  set(url: string): void {
    const clean = url.trim().replace(/\/+$/, '');
    this.baseUrl.set(clean);
    writeJson(KEY, clean);
  }

  reset(): void {
    this.set(environment.apiUrl);
  }
}
