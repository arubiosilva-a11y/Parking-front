import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TarifaVigente } from './tarifa-vigente';

describe('TarifaVigente', () => {
  let component: TarifaVigente;
  let fixture: ComponentFixture<TarifaVigente>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TarifaVigente],
    }).compileComponents();

    fixture = TestBed.createComponent(TarifaVigente);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
