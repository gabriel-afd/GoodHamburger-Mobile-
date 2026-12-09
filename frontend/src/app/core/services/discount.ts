import { ItemType } from '../models/menu-item.model';

/**
 * Prévia do desconto no app, espelhando as estratégias da API (Domain/Strategies).
 * O valor oficial é sempre o que a API calcula ao salvar.
 */
export function previewDiscount(types: ItemType[]): number {
  const t = new Set(types);
  const sandwich = t.has('Sandwich');
  const fries = t.has('Fries');
  const drink = t.has('Drink');

  if (sandwich && fries && drink) return 0.2; // FullComboStrategy
  if (sandwich && drink) return 0.15; //         SandwichWithDrinkStrategy
  if (sandwich && fries) return 0.1; //          SandwichWithFriesStrategy
  return 0; //                                   NoDiscountStrategy
}

/**
 * Arredonda como o Math.Round do C# (padrão MidpointRounding.ToEven), usado na API:
 * 1,425 → 1,42 e 1,435 → 1,44. Trabalha em centavos para evitar erro de ponto flutuante.
 */
export function discountValue(subtotal: number, pct: number): number {
  const cents = Math.round(subtotal * 100);
  const raw = (cents * Math.round(pct * 100)) / 100; // desconto em centavos (pode ter ,5)
  const floor = Math.floor(raw);
  const diff = raw - floor;
  const rounded = diff > 0.5 ? floor + 1 : diff < 0.5 ? floor : floor % 2 === 0 ? floor : floor + 1;
  return rounded / 100;
}
