import { TestBed } from '@angular/core/testing';
import { Plaza } from './plaza';

describe('Plaza', () => {
  let service: Plaza;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Plaza);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
