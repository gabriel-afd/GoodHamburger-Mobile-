/** Endereço de entrega. Preenchido pelo ViaCEP; número e complemento pelo usuário. */
export interface Address {
  cep: string;
  logradouro: string;
  bairro: string;
  localidade: string;
  uf: string;
  numero: string;
  complemento: string;
  /** Coordenadas obtidas pelo GPS do aparelho (opcional). */
  lat?: number;
  lng?: number;
}

export const emptyAddress = (): Address => ({
  cep: '', logradouro: '', bairro: '', localidade: '', uf: '', numero: '', complemento: '',
});

export const formatAddress = (a: Address) =>
  [a.logradouro && `${a.logradouro}${a.numero ? ', ' + a.numero : ''}`, a.bairro, a.localidade && `${a.localidade}/${a.uf}`]
    .filter(Boolean)
    .join(' · ');
