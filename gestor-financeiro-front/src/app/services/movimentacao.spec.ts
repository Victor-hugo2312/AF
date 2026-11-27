import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { MovimentacaoService } from './movimentacao';

describe('MovimentacaoService', () => {
  let service: MovimentacaoService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient()]
    });
    service = TestBed.inject(MovimentacaoService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});