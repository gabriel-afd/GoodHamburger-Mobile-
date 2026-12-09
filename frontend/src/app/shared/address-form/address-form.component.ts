import { Component, computed, inject, input, model, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { IonButton, IonIcon, IonInput, IonSpinner } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { locateOutline, mapOutline, searchOutline } from 'ionicons/icons';
import { Address } from '../../core/models/address.model';
import { LocationService, STORE } from '../../core/services/location.service';
import { ViaCepService } from '../../core/services/viacep.service';

/** Endereço com busca automática por CEP (ViaCEP) e localização pelo GPS. */
export const isAddressComplete = (a: Address) =>
  a.cep.replace(/\D/g, '').length === 8 && !!a.logradouro.trim() && !!a.numero.trim() && !!a.localidade.trim();

@Component({
  selector: 'app-address-form',
  templateUrl: './address-form.component.html',
  styleUrls: ['./address-form.component.scss'],
  imports: [IonInput, IonButton, IonIcon, IonSpinner, DecimalPipe],
})
export class AddressFormComponent {
  private viacep = inject(ViaCepService);
  private location = inject(LocationService);

  address = model.required<Address>();
  /** Mostra o botão "Usar minha localização". */
  showLocation = input(false);

  store = STORE;
  cepLoading = signal(false);
  cepError = signal<string | null>(null);
  locLoading = signal(false);
  locError = signal<string | null>(null);

  distance = computed(() => {
    const { lat, lng } = this.address();
    return lat != null && lng != null ? this.location.distanceKm({ lat, lng }) : null;
  });

  mapsUrl = computed(() => {
    const { lat, lng } = this.address();
    return lat != null && lng != null ? this.location.mapsUrl({ lat, lng }) : null;
  });

  constructor() {
    addIcons({ searchOutline, locateOutline, mapOutline });
  }

  patch(p: Partial<Address>): void {
    this.address.update(a => ({ ...a, ...p }));
  }

  onCepInput(value: string | null | undefined): void {
    const digits = (value ?? '').replace(/\D/g, '').slice(0, 8);
    const masked = digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits;
    this.patch({ cep: masked });
    this.cepError.set(null);
    if (digits.length === 8) this.lookup();
  }

  async lookup(): Promise<void> {
    this.cepLoading.set(true);
    this.cepError.set(null);
    try {
      const r = await this.viacep.lookup(this.address().cep);
      this.patch({ cep: r.cep, logradouro: r.logradouro, bairro: r.bairro, localidade: r.localidade, uf: r.uf });
    } catch (e) {
      this.cepError.set((e as Error).message);
    } finally {
      this.cepLoading.set(false);
    }
  }

  async useLocation(): Promise<void> {
    this.locLoading.set(true);
    this.locError.set(null);
    try {
      const c = await this.location.current();
      this.patch({ lat: c.lat, lng: c.lng });
    } catch (e) {
      this.locError.set((e as Error).message);
    } finally {
      this.locLoading.set(false);
    }
  }
}
