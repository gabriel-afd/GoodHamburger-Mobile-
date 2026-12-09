export type ItemType = 'Sandwich' | 'Fries' | 'Drink';

/** Item do cardápio, como a API .NET devolve em GET /api/Menu. */
export interface MenuItem {
  id: string;
  name: string;
  price: number;
  type: ItemType;
}

export const ITEM_TYPE_LABEL: Record<ItemType, string> = {
  Sandwich: 'Sanduíche',
  Fries: 'Acompanhamento',
  Drink: 'Bebida',
};

export const ITEM_TYPE_ICON: Record<ItemType, string> = {
  Sandwich: 'fast-food-outline',
  Fries: 'restaurant-outline',
  Drink: 'beer-outline',
};
