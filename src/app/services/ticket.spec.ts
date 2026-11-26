import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { ServicioTickets } from './ticket';

describe('ServicioTickets', () => {
  let service: ServicioTickets;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient()] });
    service = TestBed.inject(ServicioTickets);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
