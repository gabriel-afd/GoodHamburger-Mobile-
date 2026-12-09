import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ApiConfigService } from '../config/api-config.service';
import { MenuItem } from '../models/menu-item.model';

/** GET /api/Menu — cardápio vindo da API .NET. */
@Injectable({ providedIn: 'root' })
export class MenuService {
  private http = inject(HttpClient);
  private config = inject(ApiConfigService);

  getAll(): Promise<MenuItem[]> {
    return firstValueFrom(this.http.get<MenuItem[]>(`${this.config.baseUrl()}/Menu`));
  }
}
