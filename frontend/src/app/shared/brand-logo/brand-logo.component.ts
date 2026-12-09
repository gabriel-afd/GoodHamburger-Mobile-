import { Component, input } from '@angular/core';

/** Componente reutilizável com a marca do app (usado no login, cadastro e painel). */
@Component({
  selector: 'app-brand-logo',
  template: `
    <span class="mark"><img src="assets/logo.svg" alt="" /></span>
    @if (showName()) {
      <span class="name">Good<b>Hamburger</b></span>
    }
  `,
  styles: `
    :host { display: inline-flex; align-items: center; gap: 10px; }
    .mark {
      display: grid; place-items: center;
      width: var(--logo-size, 40px); height: var(--logo-size, 40px);
      border-radius: 12px; background: #fff4dc; flex-shrink: 0;
    }
    .mark img { width: 72%; height: 72%; }
    .name { font-size: 1.1rem; font-weight: 500; letter-spacing: -0.02em; white-space: nowrap; }
    .name b { font-weight: 800; }
  `,
})
export class BrandLogoComponent {
  showName = input(true);
}
