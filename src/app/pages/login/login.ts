import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Auth } from '../../services/auth';
import { mensajeApi } from '../../utils/error-api';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-login',
  styleUrl: './login.scss',
  templateUrl: './login.html',
})
export class Login {
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  protected email = '';
  protected password = '';
  protected readonly mostrarContrasena = signal(false);
  protected readonly sesion = this.auth.sesion;
  protected readonly guardando = signal(false);
  protected readonly error = signal('');
  protected readonly registrado = this.route.snapshot.queryParamMap.get('registro') === 'ok';

  protected entrar(formulario: NgForm): void {
    if (this.guardando()) {
      return;
    }
    const email = this.email.trim();
    if (formulario.invalid || !email || !this.password.trim() ||
        new TextEncoder().encode(this.password).length > 72) {
      this.error.set('Revisa el correo electrónico y la contraseña.');
      return;
    }

    this.guardando.set(true);
    this.error.set('');
    this.auth.iniciar({ email, password: this.password })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ rol }) => {
          this.password = '';
          this.guardando.set(false);
          const volver = this.route.snapshot.queryParamMap.get('volver');
          const destino = { ADMIN: '/informes', OPERADOR: '/entrada', ABONADO: '/mis-estancias' }[rol];
          if (volver?.startsWith('/') && !volver.startsWith('//')) {
            void this.router.navigateByUrl(volver, { replaceUrl: true });
          } else {
            void this.router.navigateByUrl(destino, { replaceUrl: true });
          }
        },
        error: (error: unknown) => {
          this.error.set(mensajeApi(error, 'No se pudo iniciar sesión.'));
          this.guardando.set(false);
        },
      });
  }
}
