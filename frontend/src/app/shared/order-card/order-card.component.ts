import { Component, computed, input } from '@angular/core';
import { CurrencyPipe, DatePipe, PercentPipe } from '@angular/common';
import { IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { locationOutline, storefrontOutline } from 'ionicons/icons';
import { Address, formatAddress } from '../../core/models/address.model';
import { Order, shortId } from '../../core/models/order.model';

/** Cartão de pedido, reutilizado no Painel e na lista de Pedidos. */
@Component({
  selector: 'app-order-card',
  template: `
    <div class="head">
      <strong>{{ code() }}</strong>
      <span class="date">{{ order().createdAt | date: "dd/MM 'às' HH:mm" }}</span>
    </div>
    <p class="items">{{ itemNames() }}</p>
    <div class="foot">
      <span class="where">
        <ion-icon [name]="address() ? 'location-outline' : 'storefront-outline'" />
        {{ address() ? addressText() : 'Retirada na loja' }}
      </span>
      <span class="price">
        @if (order().discountPercentage > 0) {
          <span class="badge">-{{ order().discountPercentage | percent }}</span>
        }
        <b>{{ order().total | currency }}</b>
      </span>
    </div>
  `,
  styles: `
    :host { display: block; padding: 14px 16px; }
    .head { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
    .head strong { font-size: 0.95rem; color: var(--gh-ink); }
    .date { font-size: 0.78rem; color: var(--gh-muted); }
    .items { margin: 4px 0 10px; font-size: 0.88rem; color: var(--gh-ink); line-height: 1.35; }
    .foot { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
    .where { display: flex; align-items: center; gap: 4px; min-width: 0; font-size: 0.78rem; color: var(--gh-muted);
             white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .where ion-icon { flex-shrink: 0; }
    .price { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
    .price b { font-size: 1rem; color: var(--gh-ink); }
    .badge { padding: 2px 7px; border-radius: 999px; font-size: 0.72rem; font-weight: 700;
             color: #1f6b3f; background: #e3f3e8; }
  `,
  imports: [IonIcon, CurrencyPipe, DatePipe, PercentPipe],
})
export class OrderCardComponent {
  order = input.required<Order>();
  address = input<Address | undefined>();

  code = computed(() => shortId(this.order().id));
  itemNames = computed(() => this.order().items.map(i => i.menuItemName).join(' + ') || 'Sem itens');
  addressText = computed(() => {
    const a = this.address();
    return a ? formatAddress(a) : '';
  });

  constructor() {
    addIcons({ locationOutline, storefrontOutline });
  }
}
