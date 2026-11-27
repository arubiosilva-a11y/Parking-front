import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Login } from '../login/login';
import { Registro } from './registro';

describe('Registro', () => {
  let fixture: ComponentFixture<Registro>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Registro],
      providers: [
        provideHttpClient(), provideHttpClientTesting(), provideRouter([{ path: 'login', component: Login }]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Registro);
    await fixture.whenStable();
  });

  it('envía el código de activación y la confirmación de contraseña al backend', async () => {
    const pagina: HTMLElement = fixture.nativeElement;
    const datos = {
      email: 'ana@example.com', codigo: 'c'.repeat(43), password: 'clave-de-prueba', confirmPassword: 'clave-de-prueba',
    };
    for (const [nombre, valor] of Object.entries(datos)) {
      const input = pagina.querySelector<HTMLInputElement>(`input[name="${nombre}"]`)!;
      input.value = valor;
      input.dispatchEvent(new Event('input'));
    }
    pagina.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    const http = TestBed.inject(HttpTestingController);
    const peticion = http.expectOne('/api/v1/auth/registro');
    expect(peticion.request.method).toBe('POST');
    expect(peticion.request.body).toEqual(datos);
    peticion.flush({ idUsuario: 1, nombre: 'Ana', email: datos.email, rol: 'ABONADO' });
    await fixture.whenStable();
    http.verify();
  });
});
