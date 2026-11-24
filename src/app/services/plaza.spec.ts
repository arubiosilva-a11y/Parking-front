import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { ServicioPlazas } from './plaza';

describe('ServicioPlazas', () => {
  let service: ServicioPlazas;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient()] });
    service = TestBed.inject(ServicioPlazas);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
