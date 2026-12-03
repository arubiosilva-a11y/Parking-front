import { afterNextRender, Component, ElementRef, inject, Injector, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { Navbar } from './components/navbar/navbar';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Navbar],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  private readonly contenido = viewChild.required<ElementRef<HTMLElement>>('contenido');

  protected saltarAlContenido(evento: MouseEvent): void {
    evento.preventDefault();
    this.contenido().nativeElement.focus();
  }

  constructor() {
    const router = inject(Router);
    const injector = inject(Injector);
    router.events.pipe(
      filter((evento) => evento instanceof NavigationEnd),
      takeUntilDestroyed(),
    ).subscribe(({ id }) => {
      if (!router.lastSuccessfulNavigation()?.previousNavigation) {
        return;
      }

      afterNextRender(() => {
        if (router.lastSuccessfulNavigation()?.id !== id) {
          return;
        }
        const titulo = this.contenido().nativeElement.querySelector('h1');
        titulo?.setAttribute('tabindex', '-1');
        titulo?.focus();
      }, { injector });
    });
  }
}
