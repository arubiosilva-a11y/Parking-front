import { afterNextRender, Component, DestroyRef, ElementRef, inject, Injector, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../services/auth';
import { mensajeApi } from '../../utils/error-api';

type CampoRegistro = 'email' | 'codigo' | 'password' | 'confirmPassword';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-registro',
  styleUrl: './registro.scss',
  templateUrl: './registro.html',
})
export class Registro {
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly formularioRegistro = viewChild('formulario', { read: ElementRef<HTMLFormElement> });

  protected email = '';
  protected codigo = '';
  protected password = '';
  protected confirmPassword = '';
  protected readonly sesion = this.auth.sesion;
  protected readonly guardando = signal(false);
  protected readonly error = signal('');
  protected readonly campoError = signal<CampoRegistro | null>(null);

  protected limpiarError(campo: CampoRegistro): void {
    if (this.campoError() === campo) {
      this.campoError.set(null);
      this.error.set('');
    }
  }

  protected registrar(formulario: NgForm): void {
    if (this.guardando()) {
      return;
    }
    const email = this.email.trim();
    const codigo = this.codigo.trim();
    const { password, confirmPassword } = this;
    if (!email || formulario.controls['email']?.invalid) {
      this.marcarError('email', 'Introduce el correo electrónico de tu ficha de abonado.');
      return;
    }
    if (!/^[A-Za-z0-9_-]{43}$/.test(codigo)) {
      this.marcarError('codigo', 'Introduce el código de activación de 43 caracteres.');
      return;
    }
    if (password.length < 12 || !password.trim() || new TextEncoder().encode(password).length > 72) {
      this.marcarError('password', 'La contraseña debe tener al menos 12 caracteres y ocupar como máximo 72 bytes.');
      return;
    }
    if (password !== confirmPassword) {
      this.marcarError('confirmPassword', 'Las contraseñas deben coincidir.');
      return;
    }

    this.error.set('');
    this.campoError.set(null);
    this.guardando.set(true);
    this.auth.registrar({ email, codigo, password, confirmPassword })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          formulario.resetForm({ email: '', codigo: '', password: '', confirmPassword: '' });
          this.guardando.set(false);
          void this.router.navigate(['/login'], { replaceUrl: true, queryParams: { registro: 'ok' } });
        },
        error: (error: unknown) => {
          this.error.set(mensajeApi(error, 'No se pudo activar la cuenta.'));
          this.guardando.set(false);
        },
      });
  }

  private marcarError(campo: CampoRegistro, mensaje: string): void {
    this.campoError.set(campo);
    this.error.set(mensaje);
    afterNextRender(() => {
      const input = this.formularioRegistro()?.nativeElement.elements.namedItem(campo);
      if (this.campoError() === campo && input instanceof HTMLInputElement) {
        input.focus();
      }
    }, { injector: this.injector });
  }
}
