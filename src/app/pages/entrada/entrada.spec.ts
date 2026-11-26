import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Entrada } from './entrada';

describe('Entrada', () => {
  let component: Entrada;
  let fixture: ComponentFixture<Entrada>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Entrada],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(Entrada);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('envía la matrícula normalizada y muestra la plaza devuelta', async () => {
    const pagina: HTMLElement = fixture.nativeElement;
    const input = pagina.querySelector<HTMLInputElement>('input[name="matricula"]')!;
    input.value = '1234 bcd';
    input.dispatchEvent(new Event('input'));
    pagina.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));

    const peticion = TestBed.inject(HttpTestingController).expectOne('/api/v1/tickets/entrada');
    expect(peticion.request.method).toBe('POST');
    expect(peticion.request.body).toEqual({ matricula: '1234BCD', tipo: 'NORMAL' });
    peticion.flush({ idTicket: 10, idPlaza: 8, matricula: '1234BCD' });
    await fixture.whenStable();
    expect(pagina.querySelector('[role="status"]')?.textContent).toContain('ID 8');
  });
});
