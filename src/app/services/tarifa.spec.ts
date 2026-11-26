import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { ServicioTarifas } from './tarifa';

describe('ServicioTarifas', () => {
  let service: ServicioTarifas;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient()] });
    service = TestBed.inject(ServicioTarifas);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
