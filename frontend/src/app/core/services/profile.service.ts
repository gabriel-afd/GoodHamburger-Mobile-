import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { AuthService } from '../auth/auth.service';
import { Address } from '../models/address.model';
import { readJson, writeJson } from './storage';

interface Profile {
  photo?: string;
  address?: Address;
}

/** Dados do perfil (foto e endereço padrão), salvos no aparelho por usuário. */
@Injectable({ providedIn: 'root' })
export class ProfileService {
  private auth = inject(AuthService);
  private key = computed(() => `gh.mobile.profile.${this.auth.user()?.email ?? 'anon'}`);
  private data = signal<Profile>({});

  readonly photo = computed(() => this.data().photo);
  readonly address = computed(() => this.data().address);

  constructor() {
    // Recarrega quando troca o usuário logado.
    effect(() => this.data.set(readJson<Profile>(this.key(), {})));
  }

  /** Recurso nativo: câmera/galeria (Capacitor Camera). Retorna false se o usuário cancelar. */
  async takePhoto(): Promise<boolean> {
    try {
      const photo = await Camera.getPhoto({
        quality: 70,
        width: 400,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Prompt,
        promptLabelHeader: 'Foto de perfil',
        promptLabelPhoto: 'Escolher da galeria',
        promptLabelPicture: 'Tirar foto',
        promptLabelCancel: 'Cancelar',
      });
      if (!photo.dataUrl) return false;
      this.save({ photo: photo.dataUrl });
      return true;
    } catch (e) {
      const msg = String((e as Error)?.message ?? e).toLowerCase();
      if (msg.includes('cancel')) return false;
      throw new Error('Não foi possível acessar a câmera.');
    }
  }

  removePhoto(): void {
    this.save({ photo: undefined });
  }

  saveAddress(address: Address): void {
    this.save({ address });
  }

  private save(patch: Partial<Profile>): void {
    const next = { ...this.data(), ...patch };
    this.data.set(next);
    writeJson(this.key(), next);
  }
}
