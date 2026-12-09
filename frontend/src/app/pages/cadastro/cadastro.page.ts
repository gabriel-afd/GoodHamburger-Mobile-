import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonInputPasswordToggle,
  IonRouterLinkWithHref,
  IonSpinner,
  IonToolbar,
  NavController,
  ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { arrowForward, lockClosedOutline, mailOutline, personOutline } from 'ionicons/icons';
import { AuthService } from '../../core/auth/auth.service';
import { BrandLogoComponent } from '../../shared/brand-logo/brand-logo.component';

/** Valida se "Senha" e "Confirmar senha" são iguais. */
function passwordsMatch(group: AbstractControl): ValidationErrors | null {
  const password = group.get('password')?.value;
  const confirm = group.get('confirmPassword');
  if (!confirm) return null;

  const mismatch = !!confirm.value && password !== confirm.value;
  const errors = { ...(confirm.errors ?? {}) };
  if (mismatch) errors['mismatch'] = true;
  else delete errors['mismatch'];
  confirm.setErrors(Object.keys(errors).length ? errors : null);

  return mismatch ? { mismatch: true } : null;
}

@Component({
  selector: 'app-cadastro',
  templateUrl: './cadastro.page.html',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    IonRouterLinkWithHref,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonContent,
    IonInput,
    IonInputPasswordToggle,
    IonButton,
    IonIcon,
    IonSpinner,
    BrandLogoComponent,
  ],
})
export class CadastroPage {
  private auth = inject(AuthService);
  private nav = inject(NavController);
  private toast = inject(ToastController);
  private fb = inject(FormBuilder);

  form = this.fb.nonNullable.group(
    {
      name: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
    },
    { validators: passwordsMatch },
  );

  submitting = signal(false);

  constructor() {
    addIcons({ personOutline, mailOutline, lockClosedOutline, arrowForward });
  }

  async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    try {
      const { name, email, password } = this.form.getRawValue();
      await this.auth.register(name, email, password);
      this.form.reset();

      const t = await this.toast.create({
        message: 'Conta criada com sucesso!',
        duration: 2000,
        color: 'success',
        position: 'top',
      });
      await t.present();
      await this.nav.navigateRoot('/app/painel');
    } catch (e) {
      const t = await this.toast.create({
        message: (e as Error).message,
        duration: 2500,
        color: 'danger',
        position: 'top',
      });
      await t.present();
    } finally {
      this.submitting.set(false);
    }
  }
}
