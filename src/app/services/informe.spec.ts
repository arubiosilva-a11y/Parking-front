import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { ServicioInformes } from './informe';

describe('ServicioInformes', () => {
  let service: ServicioInformes;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient()] });
    service = TestBed.inject(ServicioInformes);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
