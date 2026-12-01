import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { ServicioPromociones } from './promocion';

describe('ServicioPromociones', () => {
  let service: ServicioPromociones;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient()] });
    service = TestBed.inject(ServicioPromociones);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
