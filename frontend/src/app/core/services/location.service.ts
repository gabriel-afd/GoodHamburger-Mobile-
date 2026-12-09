import { Injectable } from '@angular/core';
import { Geolocation } from '@capacitor/geolocation';

export interface Coords {
  lat: number;
  lng: number;
}

/** Localização (fictícia) da loja, para calcular a distância de entrega. */
export const STORE = {
  name: 'Good Hamburger · Centro, Campina Grande',
  lat: -7.2307,
  lng: -35.8811,
};

/** Recurso nativo: GPS do aparelho (Capacitor Geolocation). */
@Injectable({ providedIn: 'root' })
export class LocationService {
  async current(): Promise<Coords> {
    try {
      const pos = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 15000 });
      return { lat: pos.coords.latitude, lng: pos.coords.longitude };
    } catch (e) {
      const msg = String((e as Error)?.message ?? e).toLowerCase();
      if (msg.includes('denied') || msg.includes('permission')) {
        throw new Error('Permissão de localização negada. Libere o acesso nas configurações.');
      }
      if (msg.includes('disabled') || msg.includes('unavailable')) {
        throw new Error('Localização desativada no aparelho.');
      }
      throw new Error('Não foi possível obter sua localização.');
    }
  }

  /** Distância em km entre dois pontos (fórmula de Haversine). */
  distanceKm(a: Coords, b: Coords = STORE): number {
    const R = 6371;
    const rad = (d: number) => (d * Math.PI) / 180;
    const dLat = rad(b.lat - a.lat);
    const dLng = rad(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  mapsUrl(c: Coords): string {
    return `https://www.google.com/maps?q=${c.lat},${c.lng}`;
  }
}
