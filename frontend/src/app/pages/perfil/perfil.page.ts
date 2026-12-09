import { Component, computed, inject, signal } from '@angular/core';
import {
  AlertController,
  IonButton,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonSpinner,
  IonTitle,
  IonToolbar,
  NavController,
  ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  cameraOutline,
  checkmarkCircle,
  closeCircle,
  logOutOutline,
  notificationsOutline,
  serverOutline,
  trashOutline,
} from 'ionicons/icons';
import { AuthService } from '../../core/auth/auth.service';
import { ApiConfigService } from '../../core/config/api-config.service';
import { Address, emptyAddress } from '../../core/models/address.model';
import { apiErrorMessage } from '../../core/services/api-error';
import { MenuService } from '../../core/services/menu.service';
import { NotificationService } from '../../core/services/notification.service';
import { ProfileService } from '../../core/services/profile.service';
import { AddressFormComponent, isAddressComplete } from '../../shared/address-form/address-form.component';

@Component({
  selector: 'app-perfil',
  templateUrl: './perfil.page.html',
  styleUrls: ['./perfil.page.scss'],
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton,
    IonIcon,
    IonInput,
    IonSpinner,
    AddressFormComponent,
  ],
})
export class PerfilPage {
  private auth = inject(AuthService);
  private nav = inject(NavController);
  private toast = inject(ToastController);
  private alert = inject(AlertController);
  private notifications = inject(NotificationService);
  private menuService = inject(MenuService);
  apiConfig = inject(ApiConfigService);
  profile = inject(ProfileService);

  user = this.auth.user;
  initials = computed(() =>
    (this.user()?.name ?? '?')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(p => p[0].toUpperCase())
      .join(''),
  );

  address = signal<Address>(emptyAddress());
  addressOk = computed(() => isAddressComplete(this.address()));

  notifPermission = signal<'granted' | 'denied' | 'prompt'>('prompt');

  apiUrl = signal('');
  apiStatus = signal<'idle' | 'testing' | 'ok' | 'error'>('idle');
  apiMessage = signal('');

  constructor() {
    addIcons({ cameraOutline, trashOutline, notificationsOutline, serverOutline, logOutOutline, checkmarkCircle, closeCircle });
  }

  async ionViewWillEnter(): Promise<void> {
    this.address.set({ ...(this.profile.address() ?? emptyAddress()) });
    this.apiUrl.set(this.apiConfig.baseUrl());
    this.notifPermission.set(await this.notifications.permission());
  }

  // ----- Câmera -----
  async changePhoto(): Promise<void> {
    try {
      if (await this.profile.takePhoto()) await this.showToast('Foto atualizada!', 'success');
    } catch (e) {
      await this.showToast((e as Error).message, 'danger');
    }
  }

  removePhoto(): void {
    this.profile.removePhoto();
  }

  // ----- Endereço (ViaCEP) -----
  async saveAddress(): Promise<void> {
    this.profile.saveAddress(this.address());
    await this.showToast('Endereço salvo. Ele será sugerido nos pedidos com entrega.', 'success');
  }

  // ----- Notificações -----
  async testNotification(): Promise<void> {
    const ok = await this.notifications.notify('Good Hamburger 🍔', 'As notificações estão funcionando!');
    this.notifPermission.set(await this.notifications.permission());
    if (!ok) {
      await this.showToast('Permissão de notificação negada. Libere nas configurações do aparelho/navegador.', 'warning');
    }
  }

  // ----- API -----
  async testApi(): Promise<void> {
    const previous = this.apiConfig.baseUrl();
    this.apiConfig.set(this.apiUrl());
    this.apiStatus.set('testing');
    try {
      const menu = await this.menuService.getAll();
      this.apiStatus.set('ok');
      this.apiMessage.set(`Conectado! ${menu.length} itens no cardápio.`);
    } catch (e) {
      this.apiStatus.set('error');
      this.apiMessage.set(apiErrorMessage(e, this.apiConfig.baseUrl()));
      if (!this.apiUrl().trim()) this.apiConfig.set(previous);
    }
  }

  resetApi(): void {
    this.apiConfig.reset();
    this.apiUrl.set(this.apiConfig.baseUrl());
    this.apiStatus.set('idle');
  }

  // ----- Sair -----
  async confirmLogout(): Promise<void> {
    const a = await this.alert.create({
      header: 'Sair',
      message: 'Deseja realmente sair da sua conta?',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Sair',
          role: 'destructive',
          handler: () => {
            this.auth.logout();
            this.nav.navigateRoot('/login', { animationDirection: 'back' });
          },
        },
      ],
    });
    await a.present();
  }

  private async showToast(message: string, color: string): Promise<void> {
    const t = await this.toast.create({ message, color, duration: 2500, position: 'top' });
    await t.present();
  }
}
