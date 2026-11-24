import { TestBed } from '@angular/core/testing';
import { Abonado } from './abonado';

describe('Abonado', () => {
  let service: Abonado;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Abonado);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
