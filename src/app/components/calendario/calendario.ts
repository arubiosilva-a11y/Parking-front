import { afterNextRender, booleanAttribute, Component, computed, inject, Injector, input, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { Icono } from '../icono/icono';

const mesYAnio = new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const fechaCompleta = new Intl.DateTimeFormat('es-ES', { dateStyle: 'full', timeZone: 'UTC' });
const fechaCorta = new Intl.DateTimeFormat('es-ES', {
  day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC',
});

function fechaUtc(anio: number, mes: number, dia: number): Date {
  const fecha = new Date(0);
  fecha.setUTCFullYear(anio, mes, dia);
  return fecha;
}

function hoyLocal(): Date {
  const hoy = new Date();
  return fechaUtc(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
}

function comoIso(fecha: Date): string {
  return fecha.toISOString().slice(0, 10);
}

@Component({
  selector: 'app-calendario',
  imports: [Icono],
  templateUrl: './calendario.html',
  styleUrl: './calendario.scss',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: Calendario, multi: true }],
})
export class Calendario implements ControlValueAccessor {
  readonly name = input.required<string>();
  readonly etiqueta = input.required<string>();
  readonly tituloCalendario = input('');
  readonly requerido = input(false, { alias: 'required', transform: booleanAttribute });
  readonly soloCalendario = input(false, { transform: booleanAttribute });
  readonly deshabilitado = signal(false);

  private readonly injector = inject(Injector);
  protected readonly valor = signal('');
  private readonly hoy = signal(hoyLocal());
  private readonly cursor = signal(this.hoy());
  protected readonly diaEnFoco = computed(() => comoIso(this.cursor()));
  protected readonly hoyIso = computed(() => comoIso(this.hoy()));
  protected readonly mesVisible = computed(() => mesYAnio.format(this.cursor()));
  protected readonly fechaVisible = computed(() =>
    this.valor() ? fechaCorta.format(new Date(this.valor())) : 'dd/mm/aaaa',
  );
  protected readonly diasSemana = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  protected readonly dias = computed(() => {
    const anio = this.cursor().getUTCFullYear();
    const mes = this.cursor().getUTCMonth();
    const inicio = (fechaUtc(anio, mes, 1).getUTCDay() + 6) % 7;
    const ultimo = fechaUtc(anio, mes + 1, 0).getUTCDate();
    return Array.from({ length: inicio + ultimo }, (_, indice) => {
      const numero = indice - inicio + 1;
      if (numero < 1) return null;
      const fecha = fechaUtc(anio, mes, numero);
      return { numero, iso: comoIso(fecha), etiqueta: fechaCompleta.format(fecha) };
    });
  });

  private cambio: (valor: string) => void = () => {};
  protected tocar: () => void = () => {};

  writeValue(valor: string | null): void {
    const fecha = new Date(valor ?? '');
    this.valor.set(Number.isFinite(fecha.getTime()) ? comoIso(fecha) : '');
  }

  registerOnChange(cambio: (valor: string) => void): void {
    this.cambio = cambio;
  }

  registerOnTouched(tocar: () => void): void {
    this.tocar = tocar;
  }

  setDisabledState(deshabilitado: boolean): void {
    this.deshabilitado.set(deshabilitado);
  }

  protected cambiar(valor: string, dialogo?: HTMLDialogElement): void {
    this.valor.set(valor);
    this.cambio(valor);
    dialogo?.close();
  }

  protected abrir(dialogo: HTMLDialogElement): void {
    this.hoy.set(hoyLocal());
    this.cursor.set(this.valor() ? new Date(this.valor()) : this.hoy());
    dialogo.showModal();
    const contenido = dialogo.querySelector('.contenido');
    if (contenido) contenido.scrollTop = 0;
  }

  protected alCerrar(abrirCalendario: HTMLButtonElement): void {
    abrirCalendario.focus();
    this.tocar();
  }

  protected moverMes(delta: number): void {
    const actual = this.cursor();
    const anio = actual.getUTCFullYear();
    const mes = actual.getUTCMonth() + delta;
    const ultimo = fechaUtc(anio, mes + 1, 0).getUTCDate();
    this.moverCursor(fechaUtc(anio, mes, Math.min(actual.getUTCDate(), ultimo)));
  }

  protected navegar(evento: KeyboardEvent, dialogo: HTMLDialogElement): void {
    const actual = this.cursor();
    const inicioSemana = (actual.getUTCDay() + 6) % 7;
    const saltos: Record<string, number> = {
      ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7,
      Home: -inicioSemana, End: 6 - inicioSemana,
    };

    if (evento.key === 'PageUp' || evento.key === 'PageDown') {
      const meses = evento.shiftKey ? 12 : 1;
      this.moverMes(evento.key === 'PageUp' ? -meses : meses);
    } else if (Object.hasOwn(saltos, evento.key)) {
      this.moverCursor(fechaUtc(actual.getUTCFullYear(), actual.getUTCMonth(), actual.getUTCDate() + saltos[evento.key]));
    } else {
      return;
    }

    evento.preventDefault();
    this.enfocarDia(dialogo);
  }

  private moverCursor(fecha: Date): void {
    const anio = fecha.getUTCFullYear();
    if (anio >= 1 && anio <= 9999) this.cursor.set(fecha);
  }

  private enfocarDia(dialogo: HTMLDialogElement): void {
    afterNextRender(() => {
      if (dialogo.open) dialogo.querySelector<HTMLButtonElement>('.dias [tabindex="0"]')?.focus();
    }, { injector: this.injector });
  }
}
