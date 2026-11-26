import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ImporteTicket } from './importe-ticket';

describe('ImporteTicket', () => {
  let component: ImporteTicket;
  let fixture: ComponentFixture<ImporteTicket>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ImporteTicket],
    }).compileComponents();

    fixture = TestBed.createComponent(ImporteTicket);
    fixture.componentRef.setInput('importe', 0);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
