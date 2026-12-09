import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonHeader,
  IonIcon,
  IonRefresher,
  IonRefresherContent,
  IonRouterLinkWithHref,
  IonSkeletonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { addOutline, cloudOfflineOutline, chevronForward } from 'ionicons/icons';
import { AuthService } from '../../core/auth/auth.service';
import { ApiConfigService } from '../../core/config/api-config.service';
import { Order } from '../../core/models/order.model';
import { apiErrorMessage } from '../../core/services/api-error';
import { OrderAddressService } from '../../core/services/order-address.service';
import { OrderService } from '../../core/services/order.service';
import { ProfileService } from '../../core/services/profile.service';
import { BrandLogoComponent } from '../../shared/brand-logo/brand-logo.component';
import { OrderCardComponent } from '../../shared/order-card/order-card.component';

const isToday = (iso: string) => new Date(iso).toDateString() === new Date().toDateString();

@Component({
  selector: 'app-painel',
  templateUrl: './painel.page.html',
  styleUrls: ['./painel.page.scss'],
  imports: [
    RouterLink,
    IonRouterLinkWithHref,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton,
    IonIcon,
    IonRefresher,
    IonRefresherContent,
    IonSkeletonText,
    CurrencyPipe,
    BrandLogoComponent,
    OrderCardComponent,
  ],
})
export class PainelPage {
  private auth = inject(AuthService);
  private orderService = inject(OrderService);
  private config = inject(ApiConfigService);
  addresses = inject(OrderAddressService);
  profile = inject(ProfileService);

  user = this.auth.user;
  firstName = computed(() => this.user()?.name.split(' ')[0] ?? '');
  initials = computed(() =>
    (this.user()?.name ?? '?')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(p => p[0].toUpperCase())
      .join(''),
  );
  greeting = computed(() => {
    const h = new Date().getHours();
    return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
  });

  orders = signal<Order[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);

  todayCount = computed(() => this.orders().filter(o => isToday(o.createdAt)).length);
  revenue = computed(() => this.orders().reduce((s, o) => s + o.total, 0));
  avgTicket = computed(() => (this.orders().length ? this.revenue() / this.orders().length : 0));
  combos = computed(() => this.orders().filter(o => o.discountPercentage >= 0.2).length);
  recent = computed(() => this.orders().slice(0, 3));

  constructor() {
    addIcons({ addOutline, cloudOfflineOutline, chevronForward });
  }

  /** Ciclo de vida do Ionic: recarrega sempre que a aba volta a ficar visível. */
  ionViewWillEnter(): void {
    this.load();
  }

  async load(event?: CustomEvent): Promise<void> {
    if (!event) this.loading.set(!this.orders().length);
    this.error.set(null);
    try {
      this.orders.set(await this.orderService.getAll());
    } catch (e) {
      this.error.set(apiErrorMessage(e, this.config.baseUrl()));
    } finally {
      this.loading.set(false);
      (event?.target as HTMLIonRefresherElement | undefined)?.complete();
    }
  }
}
