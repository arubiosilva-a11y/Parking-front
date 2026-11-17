import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MisEstancias } from './mis-estancias';

describe('MisEstancias', () => {
  let component: MisEstancias;
  let fixture: ComponentFixture<MisEstancias>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MisEstancias],
    }).compileComponents();

    fixture = TestBed.createComponent(MisEstancias);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
