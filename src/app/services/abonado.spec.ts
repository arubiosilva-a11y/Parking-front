import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { ServicioAbonados } from './abonado';

describe('ServicioAbonados', () => {
  let service: ServicioAbonados;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient()] });
    service = TestBed.inject(ServicioAbonados);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
