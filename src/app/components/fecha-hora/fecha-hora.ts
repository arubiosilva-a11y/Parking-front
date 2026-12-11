import { Component, computed, input, signal } from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { Calendario } from '../calendario/calendario';
import { SelectorHora } from '../selector-hora/selector-hora';

@Component({
  selector: 'app-fecha-hora',
  imports: [Calendario, FormsModule, SelectorHora],
  templateUrl: './fecha-hora.html',
  styleUrl: './fecha-hora.scss',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: FechaHora, multi: true }],
})
export class FechaHora implements ControlValueAccessor {
  readonly name = input.required<string>();
  readonly etiqueta = input.required<string>();

  protected readonly fecha = signal('');
  protected readonly hora = signal('');
  protected readonly deshabilitado = signal(false);
  protected readonly valor = computed(() => {
    const fecha = this.fecha();
    const hora = this.hora();
    return fecha && hora ? `${fecha}T${hora}` : '';
  });

  private cambio: (valor: string) => void = () => {};
  protected tocar: () => void = () => {};

  writeValue(valor: string | null): void {
    const [fecha = '', hora = ''] = (valor ?? '').split('T');
    this.fecha.set(fecha);
    this.hora.set(hora);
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

  protected cambiarFechaHora(valor: string): void {
    this.writeValue(valor);
    this.cambio(valor);
  }

  protected cambiarFecha(fecha: string): void {
    this.fecha.set(fecha);
    this.cambio(this.valor());
    this.tocar();
  }

  protected cambiarHora(hora: string): void {
    this.hora.set(hora);
    this.cambio(this.valor());
  }
}
