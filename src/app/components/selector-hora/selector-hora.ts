import { afterNextRender, Component, inject, Injector, input, output, signal, WritableSignal } from '@angular/core';
import { Icono } from '../icono/icono';

function dosDigitos(valor: number): string {
  return String(valor).padStart(2, '0');
}

@Component({
  selector: 'app-selector-hora',
  imports: [Icono],
  templateUrl: './selector-hora.html',
  styleUrl: './selector-hora.scss',
})
export class SelectorHora {
  readonly name = input.required<string>();
  readonly valor = input.required<string>();
  readonly deshabilitado = input(false);
  readonly horaCambiada = output<string>();
  readonly tocado = output<void>();

  private readonly injector = inject(Injector);
  private readonly hora = signal(0);
  private readonly minuto = signal(0);
  protected readonly opciones = [
    { etiqueta: 'Horas', seleccion: this.hora, valores: Array.from({ length: 24 }, (_, i) => dosDigitos(i)) },
    { etiqueta: 'Minutos', seleccion: this.minuto, valores: Array.from({ length: 60 }, (_, i) => dosDigitos(i)) },
  ];

  protected abrir(dialogo: HTMLDialogElement): void {
    const ahora = new Date();
    const [hora, minuto] = this.valor().split(':');
    this.hora.set(hora ? Number(hora) : ahora.getHours());
    this.minuto.set(minuto ? Number(minuto) : ahora.getMinutes());
    dialogo.showModal();
    afterNextRender(() => {
      if (!dialogo.open) return;
      for (const lista of dialogo.querySelectorAll<HTMLElement>('.lista')) {
        const seleccionado = lista.querySelector<HTMLElement>('[aria-pressed="true"]');
        if (seleccionado) {
          lista.scrollTop = seleccionado.offsetTop - (lista.clientHeight - seleccionado.offsetHeight) / 2;
        }
      }
    }, { injector: this.injector });
  }

  protected aplicar(dialogo: HTMLDialogElement): void {
    this.horaCambiada.emit(`${dosDigitos(this.hora())}:${dosDigitos(this.minuto())}`);
    dialogo.close();
  }

  protected borrar(dialogo: HTMLDialogElement): void {
    this.horaCambiada.emit('');
    dialogo.close();
  }

  protected alCerrar(abrirHora: HTMLButtonElement): void {
    abrirHora.focus();
    this.tocado.emit();
  }

  protected navegar(evento: KeyboardEvent, lista: HTMLElement, seleccion: WritableSignal<number>): void {
    const ultimo = lista.children.length - 1;
    const actual = seleccion();
    const destinos: Record<string, number> = {
      ArrowUp: Math.max(0, actual - 1), ArrowDown: Math.min(ultimo, actual + 1), Home: 0, End: ultimo,
    };
    if (!Object.hasOwn(destinos, evento.key)) return;

    evento.preventDefault();
    const siguiente = destinos[evento.key];
    seleccion.set(siguiente);
    (lista.children.item(siguiente) as HTMLButtonElement | null)?.focus();
  }
}
