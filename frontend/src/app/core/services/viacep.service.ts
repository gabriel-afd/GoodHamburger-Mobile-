import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

interface ViaCepResponse {
  cep: string;
  logradouro: string;
  complemento: string;
  bairro: string;
  localidade: string;
  uf: string;
  erro?: boolean | string;
}

export type CepResult = Pick<ViaCepResponse, 'cep' | 'logradouro' | 'bairro' | 'localidade' | 'uf'>;

/** API pública ViaCEP (https://viacep.com.br): busca endereço a partir do CEP. */
@Injectable({ providedIn: 'root' })
export class ViaCepService {
  private http = inject(HttpClient);

  async lookup(cep: string): Promise<CepResult> {
    const digits = cep.replace(/\D/g, '');
    if (digits.length !== 8) throw new Error('O CEP deve ter 8 dígitos.');

    let res: ViaCepResponse;
    try {
      res = await firstValueFrom(this.http.get<ViaCepResponse>(`https://viacep.com.br/ws/${digits}/json/`));
    } catch {
      throw new Error('Não foi possível consultar o ViaCEP. Verifique sua conexão.');
    }

    if (res.erro) throw new Error('CEP não encontrado.');
    const { logradouro, bairro, localidade, uf } = res;
    return { cep: res.cep, logradouro, bairro, localidade, uf };
  }
}
