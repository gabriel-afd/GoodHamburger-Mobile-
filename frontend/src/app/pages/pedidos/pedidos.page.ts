import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  AlertController,
  IonButton,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonItem,
  IonItemOption,
  IonItemOptions,
  IonItemSliding,
  IonList,
  IonRefresher,
  IonRefresherContent,
  IonSkeletonText,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { add, cloudOfflineOutline, trashOutline } from 'ionicons/icons';
import { ApiConfigService } from '../../core/config/api-config.service';
import { Order, shortId } from '../../core/models/order.model';
import { apiErrorMessage } from '../../core/services/api-error';
import { OrderAddressService } from '../../core/services/order-address.service';
import { OrderService } from '../../core/services/order.service';
import { OrderCardComponent } from '../../shared/order-card/order-card.component';

@Component({
  selector: 'app-pedidos',
  templateUrl: './pedidos.page.html',
  styleUrls: ['./pedidos.page.scss'],
  imports: [
    RouterLink,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonItemSliding,
    IonItemOptions,
    IonItemOption,
    IonIcon,
    IonButton,
    IonFab,
    IonFabButton,
    IonRefresher,
    IonRefresherContent,
    IonSkeletonText,
    CurrencyPipe,
    OrderCardComponent,
  ],
})
export class PedidosPage {
  private orderService = inject(OrderService);
  private config = inject(ApiConfigService);
  private alert = inject(AlertController);
  private toast = inject(ToastController);
  addresses = inject(OrderAddressService);

  orders = signal<Order[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  revenue = computed(() => this.orders().reduce((s, o) => s + o.total, 0));

  constructor() {
    addIcons({ add, trashOutline, cloudOfflineOutline });
  }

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

  async confirmDelete(order: Order, sliding: IonItemSliding): Promise<void> {
    await sliding.close();
    const a = await this.alert.create({
      header: 'Excluir pedido',
      message: `Deseja excluir o pedido ${shortId(order.id)}?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Excluir', role: 'destructive', handler: () => this.delete(order) },
      ],
    });
    await a.present();
  }

  private async delete(order: Order): Promise<void> {
    try {
      await this.orderService.delete(order.id);
      this.addresses.remove(order.id);
      this.orders.update(list => list.filter(o => o.id !== order.id));
      await this.showToast(`Pedido ${shortId(order.id)} excluído.`, 'success');
    } catch (e) {
      await this.showToast(apiErrorMessage(e, this.config.baseUrl()), 'danger');
    }
  }

  private async showToast(message: string, color: string): Promise<void> {
    const t = await this.toast.create({ message, color, duration: 2200, position: 'top' });
    await t.present();
  }
}
