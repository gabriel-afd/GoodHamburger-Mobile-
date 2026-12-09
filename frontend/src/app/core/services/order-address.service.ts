import { Injectable } from '@angular/core';
import { Address } from '../models/address.model';
import { readJson, writeJson } from './storage';

const KEY = 'gh.mobile.orderAddresses';

/**
 * A API .NET ainda não tem campo de endereço no pedido,
 * então o endereço de entrega fica salvo no aparelho, ligado ao id do pedido.
 */
@Injectable({ providedIn: 'root' })
export class OrderAddressService {
  private map = readJson<Record<string, Address>>(KEY, {});

  get(orderId: string): Address | undefined {
    return this.map[orderId];
  }

  set(orderId: string, address: Address): void {
    this.map = { ...this.map, [orderId]: address };
    writeJson(KEY, this.map);
  }

  remove(orderId: string): void {
    const { [orderId]: _, ...rest } = this.map;
    this.map = rest;
    writeJson(KEY, this.map);
  }
}
