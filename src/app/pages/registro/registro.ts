import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../services/auth';
import { mensajeApi } from '../../utils/error-api';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-registro',
  styleUrl: './registro.css',
  templateUrl: './registro.html',
})
export class Registro {
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected email = '';
  protected codigo = '';
  protected password = '';
  protected confirmPassword = '';
  protected readonly sesion = this.auth.sesion;
  protected readonly guardando = signal(false);
  protected readonly error = signal('');

  protected registrar(formulario: NgForm): void {
    if (this.guardando()) {
      return;
    }
    const email = this.email.trim();
    const codigo = this.codigo.trim();
    const { password, confirmPassword } = this;
    if (!email || formulario.controls['email']?.invalid) {
      this.error.set('Introduce el correo electrónico de tu ficha de abonado.');
      return;
    }
    if (!/^[A-Za-z0-9_-]{43}$/.test(codigo)) {
      this.error.set('Introduce el código de activación de 43 caracteres.');
      return;
    }
    if (password.length < 12 || !password.trim() || new TextEncoder().encode(password).length > 72) {
      this.error.set('La contraseña debe tener al menos 12 caracteres y ocupar como máximo 72 bytes.');
      return;
    }
    if (password !== confirmPassword) {
      this.error.set('Las contraseñas deben coincidir.');
      return;
    }

    this.error.set('');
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
}
