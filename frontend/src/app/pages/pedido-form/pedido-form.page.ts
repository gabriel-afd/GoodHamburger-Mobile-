import { Component, computed, inject, input, signal } from '@angular/core';
import { CurrencyPipe, PercentPipe } from '@angular/common';
import {
  AlertController,
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonFooter,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonRadio,
  IonRadioGroup,
  IonSegment,
  IonSegmentButton,
  IonSkeletonText,
  IonSpinner,
  IonTitle,
  IonToolbar,
  NavController,
  ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  beerOutline,
  bicycleOutline,
  cloudOfflineOutline,
  fastFoodOutline,
  personCircleOutline,
  restaurantOutline,
  storefrontOutline,
  trashOutline,
} from 'ionicons/icons';
import { ApiConfigService } from '../../core/config/api-config.service';
import { Address, emptyAddress, formatAddress } from '../../core/models/address.model';
import { ITEM_TYPE_ICON, ITEM_TYPE_LABEL, ItemType, MenuItem } from '../../core/models/menu-item.model';
import { shortId } from '../../core/models/order.model';
import { apiErrorMessage } from '../../core/services/api-error';
import { discountValue, previewDiscount } from '../../core/services/discount';
import { MenuService } from '../../core/services/menu.service';
import { NotificationService } from '../../core/services/notification.service';
import { OrderAddressService } from '../../core/services/order-address.service';
import { OrderService } from '../../core/services/order.service';
import { ProfileService } from '../../core/services/profile.service';
import { AddressFormComponent, isAddressComplete } from '../../shared/address-form/address-form.component';

type Selection = Record<ItemType, string | null>;
type Delivery = 'retirada' | 'entrega';

const TYPES: ItemType[] = ['Sandwich', 'Fries', 'Drink'];
const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

@Component({
  selector: 'app-pedido-form',
  templateUrl: './pedido-form.page.html',
  styleUrls: ['./pedido-form.page.scss'],
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonButton,
    IonContent,
    IonFooter,
    IonIcon,
    IonList,
    IonItem,
    IonLabel,
    IonRadioGroup,
    IonRadio,
    IonSegment,
    IonSegmentButton,
    IonSkeletonText,
    IonSpinner,
    CurrencyPipe,
    PercentPipe,
    AddressFormComponent,
  ],
})
export class PedidoFormPage {
  private menuService = inject(MenuService);
  private orderService = inject(OrderService);
  private addresses = inject(OrderAddressService);
  private notifications = inject(NotificationService);
  private profile = inject(ProfileService);
  private config = inject(ApiConfigService);
  private nav = inject(NavController);
  private toast = inject(ToastController);
  private alert = inject(AlertController);

  /** Parâmetro da rota /app/pedidos/:id (vazio em /app/pedidos/novo). */
  id = input<string>();
  isEdit = computed(() => !!this.id());
  title = computed(() => (this.id() ? `Pedido ${shortId(this.id()!)}` : 'Novo pedido'));

  menu = signal<MenuItem[]>([]);
  selection = signal<Selection>({ Sandwich: null, Fries: null, Drink: null });
  delivery = signal<Delivery>('retirada');
  address = signal<Address>(emptyAddress());

  loading = signal(true);
  saving = signal(false);
  error = signal<string | null>(null);

  profileAddress = this.profile.address;

  groups = computed(() =>
    TYPES.map(type => ({
      type,
      label: ITEM_TYPE_LABEL[type],
      icon: ITEM_TYPE_ICON[type],
      items: this.menu().filter(i => i.type === type),
    })).filter(g => g.items.length),
  );

  selectedItems = computed(() => {
    const ids = Object.values(this.selection()).filter((v): v is string => !!v);
    return this.menu().filter(i => ids.includes(i.id));
  });
  subtotal = computed(() => this.selectedItems().reduce((s, i) => s + i.price, 0));
  discountPct = computed(() => previewDiscount(this.selectedItems().map(i => i.type)));
  discount = computed(() => discountValue(this.subtotal(), this.discountPct()));
  total = computed(() => this.subtotal() - this.discount());

  addressOk = computed(() => this.delivery() === 'retirada' || isAddressComplete(this.address()));
  canSubmit = computed(() => this.selectedItems().length > 0 && this.addressOk() && !this.saving());

  constructor() {
    addIcons({
      fastFoodOutline,
      restaurantOutline,
      beerOutline,
      storefrontOutline,
      bicycleOutline,
      trashOutline,
      cloudOfflineOutline,
      personCircleOutline,
    });
  }

  ionViewWillEnter(): void {
    this.load();
  }

  async load(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    try {
      const id = this.id();
      const [menu, order] = await Promise.all([
        this.menuService.getAll(),
        id ? this.orderService.getById(id) : Promise.resolve(null),
      ]);
      this.menu.set(menu);

      if (order) {
        const sel: Selection = { Sandwich: null, Fries: null, Drink: null };
        for (const item of order.items) {
          const m = menu.find(x => x.id === item.menuItemId);
          if (m) sel[m.type] = m.id;
        }
        this.selection.set(sel);

        const saved = this.addresses.get(order.id);
        this.delivery.set(saved ? 'entrega' : 'retirada');
        this.address.set(saved ?? emptyAddress());
      }
    } catch (e) {
      this.error.set(apiErrorMessage(e, this.config.baseUrl()));
    } finally {
      this.loading.set(false);
    }
  }

  select(type: ItemType, id: string | null | undefined): void {
    this.selection.update(s => ({ ...s, [type]: id ?? null }));
  }

  setDelivery(value: unknown): void {
    const d = value === 'entrega' ? 'entrega' : 'retirada';
    this.delivery.set(d);
    // Na primeira vez, sugere o endereço salvo no perfil.
    const profileAddress = this.profileAddress();
    if (d === 'entrega' && !this.address().cep && profileAddress) {
      this.address.set({ ...profileAddress });
    }
  }

  useProfileAddress(): void {
    const a = this.profileAddress();
    if (a) this.address.set({ ...a });
  }

  async submit(): Promise<void> {
    if (!this.canSubmit()) return;
    this.saving.set(true);

    try {
      const request = { menuItemIds: this.selectedItems().map(i => i.id) };
      const id = this.id();
      const order = id ? await this.orderService.update(id, request) : await this.orderService.create(request);

      const isDelivery = this.delivery() === 'entrega';
      if (isDelivery) this.addresses.set(order.id, this.address());
      else this.addresses.remove(order.id);

      // Recurso nativo: notificação local com o resumo do pedido.
      const where = isDelivery ? `Entrega em ${formatAddress(this.address())}` : 'Retirada na loja';
      const notified = await this.notifications.notify(
        `Pedido ${shortId(order.id)} ${id ? 'atualizado' : 'confirmado'}!`,
        `Total ${brl.format(order.total)} · ${where}`,
      );

      const t = await this.toast.create({
        message: `Pedido ${id ? 'atualizado' : 'criado'} · total ${brl.format(order.total)}${notified ? '' : ' (notificações desativadas)'}`,
        color: 'success',
        duration: 2500,
        position: 'top',
      });
      await t.present();
      await this.nav.navigateBack('/app/pedidos');
    } catch (e) {
      const t = await this.toast.create({
        message: apiErrorMessage(e, this.config.baseUrl()),
        color: 'danger',
        duration: 3000,
        position: 'top',
      });
      await t.present();
    } finally {
      this.saving.set(false);
    }
  }

  async confirmDelete(): Promise<void> {
    const id = this.id();
    if (!id) return;
    const a = await this.alert.create({
      header: 'Excluir pedido',
      message: `Deseja excluir o pedido ${shortId(id)}?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Excluir',
          role: 'destructive',
          handler: async () => {
            try {
              await this.orderService.delete(id);
              this.addresses.remove(id);
              await this.nav.navigateBack('/app/pedidos');
            } catch (e) {
              const t = await this.toast.create({
                message: apiErrorMessage(e, this.config.baseUrl()),
                color: 'danger',
                duration: 3000,
                position: 'top',
              });
              await t.present();
            }
          },
        },
      ],
    });
    await a.present();
  }
}
