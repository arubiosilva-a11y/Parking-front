import type { ComponentFixture } from '@angular/core/testing';

async function abrirSelector(fixture: ComponentFixture<unknown>, selector: string): Promise<HTMLDialogElement> {
  const pagina: HTMLElement = fixture.nativeElement;
  const campo = pagina.querySelector(selector)!;
  const dialogo = campo.querySelector('dialog')!;
  // JSDOM no implementa los métodos de HTMLDialogElement.
  dialogo.showModal = () => { dialogo.open = true; };
  dialogo.close = () => { dialogo.open = false; };
  campo.querySelector<HTMLButtonElement>('.abrir')!.click();
  await fixture.whenStable();
  return dialogo;
}

export async function elegirFecha(
  fixture: ComponentFixture<unknown>,
  selector: string,
  dia: string,
  mesSiguiente = false,
): Promise<void> {
  const dialogo = await abrirSelector(fixture, selector);
  if (mesSiguiente) {
    dialogo.querySelector<HTMLButtonElement>('[aria-label="Mes siguiente"]')!.click();
    await fixture.whenStable();
  }
  const botonDia = [...dialogo.querySelectorAll<HTMLButtonElement>('.dias button')]
    .find((boton) => boton.textContent.trim() === dia)!;
  botonDia.click();
  await fixture.whenStable();
}

export async function elegirHora(
  fixture: ComponentFixture<unknown>,
  selector: string,
  hora: number,
  minuto: number,
): Promise<void> {
  const dialogo = await abrirSelector(fixture, selector);
  const [horas, minutos] = dialogo.querySelectorAll('.lista');
  horas.querySelectorAll('button')[hora].click();
  minutos.querySelectorAll('button')[minuto].click();
  dialogo.querySelector<HTMLButtonElement>('footer button:last-child')!.click();
  await fixture.whenStable();
}
