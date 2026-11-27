import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GestorFinanceiro } from './gestor-financeiro';

describe('GestorFinanceiro', () => {
  let component: GestorFinanceiro;
  let fixture: ComponentFixture<GestorFinanceiro>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GestorFinanceiro],
    }).compileComponents();

    fixture = TestBed.createComponent(GestorFinanceiro);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
