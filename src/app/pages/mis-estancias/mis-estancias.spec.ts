import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MisEstancias } from './mis-estancias';

describe('MisEstancias', () => {
  let component: MisEstancias;
  let fixture: ComponentFixture<MisEstancias>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MisEstancias],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(MisEstancias);
    component = fixture.componentInstance;
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('/api/v1/tickets?page=0&size=20').flush({
      content: [], page: { size: 20, number: 0, totalElements: 0, totalPages: 0 },
    });
    http.verify();
    await fixture.whenStable();
  });

  it('usa el listado de la sesión sin mostrar el filtro de matrícula', () => {
    expect(component).toBeTruthy();
    const pagina: HTMLElement = fixture.nativeElement;
    expect(pagina.querySelector('h1')?.textContent).toBe('Mis estancias');
    expect(pagina.querySelector('input[name="matricula"]')).toBeNull();
  });
});
