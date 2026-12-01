import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Paginador } from './paginador';

describe('Paginador', () => {
  let fixture: ComponentFixture<Paginador>;
  let vista: HTMLElement;

  function mostrar(pagina: number, total: number): void {
    fixture.componentRef.setInput('pagina', pagina);
    fixture.componentRef.setInput('totalPaginas', total);
    fixture.detectChanges();
  }

  const numeroVisible = (elemento: Element) => elemento.textContent?.trim();

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [Paginador] });
    fixture = TestBed.createComponent(Paginador);
    fixture.componentRef.setInput('etiqueta', 'Paginación');
    vista = fixture.nativeElement;
  });

  it('muestra la página actual, sus vecinas y los extremos de un listado largo', () => {
    mostrar(4, 10);
    expect([...vista.querySelectorAll('li:not(:first-child):not(:last-child)')].map(numeroVisible))
      .toEqual(['1', '…', '4', '5', '6', '…', '10']);
    expect(vista.querySelector('[aria-current="page"]')?.textContent).toBe('5');
    expect([...vista.querySelectorAll('.page-item:not(.solo-escritorio) button:not(.flecha)')].map(numeroVisible))
      .toEqual(['4', '5', '6']);
  });

  it('emite el índice de los saltos y desactiva las flechas en los extremos', () => {
    const cambios: number[] = [];
    fixture.componentInstance.paginaCambiada.subscribe((pagina) => cambios.push(pagina));
    mostrar(0, 5);
    const anterior = vista.querySelector<HTMLButtonElement>('button.anterior')!;
    const siguiente = vista.querySelector<HTMLButtonElement>('button.siguiente')!;
    expect(anterior.disabled).toBe(true);
    expect(siguiente.disabled).toBe(false);
    vista.querySelector<HTMLButtonElement>('button[aria-label="Página 4 de 5"]')!.click();
    vista.querySelector<HTMLButtonElement>('[aria-current="page"]')!.click();
    siguiente.click();

    mostrar(4, 5);
    expect(anterior.disabled).toBe(false);
    expect(siguiente.disabled).toBe(true);
    anterior.click();
    expect(cambios).toEqual([3, 1, 3]);
  });

  it('oculta el control si solo hay una página y permite volver si el índice queda fuera de rango', () => {
    const cambios: number[] = [];
    fixture.componentInstance.paginaCambiada.subscribe((pagina) => cambios.push(pagina));
    mostrar(0, 1);
    expect(vista.querySelector('nav')).toBeNull();
    mostrar(5, 1);
    vista.querySelector('button')!.click();
    expect(cambios).toEqual([0]);
  });
});
