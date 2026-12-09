import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonIcon,
  IonInput,
  IonInputPasswordToggle,
  IonRouterLinkWithHref,
  IonSpinner,
  NavController,
  ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { arrowForward, lockClosedOutline, mailOutline } from 'ionicons/icons';
import { AuthService } from '../../core/auth/auth.service';
import { BrandLogoComponent } from '../../shared/brand-logo/brand-logo.component';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    IonRouterLinkWithHref,
    IonContent,
    IonInput,
    IonInputPasswordToggle,
    IonButton,
    IonIcon,
    IonSpinner,
    BrandLogoComponent,
  ],
})
export class LoginPage {
  private auth = inject(AuthService);
  private nav = inject(NavController);
  private toast = inject(ToastController);
  private fb = inject(FormBuilder);

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  submitting = signal(false);

  constructor() {
    addIcons({ mailOutline, lockClosedOutline, arrowForward });
  }

  /** Preenche o formulário com o usuário mockado, para facilitar a avaliação. */
  fillDemo(): void {
    this.form.setValue({ email: 'demo@goodhamburger.com', password: '123456' });
  }

  async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    try {
      const { email, password } = this.form.getRawValue();
      await this.auth.login(email, password);
      this.form.reset();
      // navigateRoot limpa o histórico: o botão "voltar" não retorna ao login.
      await this.nav.navigateRoot('/app/painel');
    } catch (e) {
      await this.showError((e as Error).message);
    } finally {
      this.submitting.set(false);
    }
  }

  private async showError(message: string): Promise<void> {
    const t = await this.toast.create({ message, duration: 2500, color: 'danger', position: 'top' });
    await t.present();
  }
}
