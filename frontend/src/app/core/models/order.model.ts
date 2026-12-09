/** Pedido, como a API .NET devolve em /api/Orders. */
export interface OrderItem {
  id: string;
  menuItemId: string;
  menuItemName: string;
  menuItemPrice: number;
}

export interface Order {
  id: string;
  items: OrderItem[];
  subtotal: number;
  /** Fração: 0.2 = 20%. */
  discountPercentage: number;
  discount: number;
  total: number;
  createdAt: string;
  updatedAt?: string | null;
}

export interface OrderRequest {
  menuItemIds: string[];
}

/** Número curto para exibir (#2486767B). */
export const shortId = (id: string) => '#' + id.slice(0, 8).toUpperCase();
