import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ApiConfigService } from '../config/api-config.service';
import { Order, OrderRequest } from '../models/order.model';

/**
 * A API grava as datas com DateTime.UtcNow, mas as devolve sem o "Z" (ex.: 2026-11-14T00:04:43).
 * Sem isso o app leria como horário local e mostraria a hora 3h adiantada.
 */
const asUtc = (d?: string | null) => (d && !/([zZ]|[+-]\d\d:\d\d)$/.test(d) ? d + 'Z' : d);
const normalize = (o: Order): Order => ({ ...o, createdAt: asUtc(o.createdAt)!, updatedAt: asUtc(o.updatedAt) });

/** CRUD de pedidos em /api/Orders da API .NET. */
@Injectable({ providedIn: 'root' })
export class OrderService {
  private http = inject(HttpClient);
  private config = inject(ApiConfigService);

  private get url() {
    return `${this.config.baseUrl()}/Orders`;
  }

  async getAll(): Promise<Order[]> {
    const orders = await firstValueFrom(this.http.get<Order[]>(this.url));
    return orders.map(normalize).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async getById(id: string): Promise<Order> {
    return normalize(await firstValueFrom(this.http.get<Order>(`${this.url}/${id}`)));
  }

  async create(request: OrderRequest): Promise<Order> {
    return normalize(await firstValueFrom(this.http.post<Order>(this.url, request)));
  }

  async update(id: string, request: OrderRequest): Promise<Order> {
    return normalize(await firstValueFrom(this.http.put<Order>(`${this.url}/${id}`, request)));
  }

  delete(id: string): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${this.url}/${id}`));
  }
}
