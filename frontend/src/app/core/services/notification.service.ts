import { Injectable } from '@angular/core';
import { LocalNotifications } from '@capacitor/local-notifications';

/** Recurso nativo: notificações locais (Capacitor). No navegador usa a Notification API. */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  private nextId = Math.floor(Date.now() / 1000) % 100000;

  async permission(): Promise<'granted' | 'denied' | 'prompt'> {
    try {
      const { display } = await LocalNotifications.checkPermissions();
      return display === 'granted' ? 'granted' : display === 'denied' ? 'denied' : 'prompt';
    } catch {
      return 'denied';
    }
  }

  async ensurePermission(): Promise<boolean> {
    try {
      let { display } = await LocalNotifications.checkPermissions();
      if (display !== 'granted' && display !== 'denied') {
        ({ display } = await LocalNotifications.requestPermissions());
      }
      return display === 'granted';
    } catch {
      return false;
    }
  }

  /** Dispara uma notificação imediatamente. Retorna false se não houver permissão. */
  async notify(title: string, body: string): Promise<boolean> {
    if (!(await this.ensurePermission())) return false;
    try {
      await LocalNotifications.schedule({
        notifications: [{ id: ++this.nextId, title, body }],
      });
      return true;
    } catch {
      return false;
    }
  }
}
