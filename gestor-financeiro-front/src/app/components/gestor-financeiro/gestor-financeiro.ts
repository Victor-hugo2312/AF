import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Movimentacao, MovimentacaoService } from '../../services/movimentacao';

export interface ItemGrafico {
  categoria: string;
  total: number;
  percentual: number;
  cor: string;
}

@Component({
  selector: 'app-gestor-financeiro',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './gestor-financeiro.html',
  styleUrl: './gestor-financeiro.css'
})
export class GestorFinanceiro implements OnInit {
  private api = inject(MovimentacaoService);
  private cdr = inject(ChangeDetectorRef);
  movimentacoes: Movimentacao[] = [];
  carregando = false;
  salvando = false;
  erro = '';

  // Controle de edição (CRUD)
  editandoId: string | null = null;

  // Campos do formulário
  descricao = '';
  tipo: 'receita' | 'despesa' = 'despesa';
  categoria = 'Alimentação';
  valor: number | null = null;
  data = new Date().toISOString().split('T')[0];

  // Filtros
  filtroCategoria = 'TODAS';
  filtroTipo: 'TODOS' | 'receita' | 'despesa' = 'TODOS';

  // Categorias e suas respectivas cores
  readonly categoriasDisponiveis: string[] = [
    'Salário',
    'Freelance',
    'Investimentos',
    'Alimentação',
    'Moradia',
    'Transporte',
    'Lazer',
    'Saúde',
    'Outros'
  ];

  readonly coresCategorias: Record<string, string> = {
    'Salário': '#16a34a',
    'Freelance': '#0d9488',
    'Investimentos': '#2563eb',
    'Alimentação': '#ea580c',
    'Moradia': '#7c3aed',
    'Transporte': '#d97706',
    'Lazer': '#db2777',
    'Saúde': '#dc2626',
    'Outros': '#4b5563'
  };

  ngOnInit(): void {
    this.carregar();
  }

  obterCorCategoria(categoria: string): string {
    return this.coresCategorias[categoria] || '#4b5563';
  }

  carregar(): void {
    this.carregando = true;
    this.erro = '';
    this.api.listar().subscribe({
      next: (dados) => {
        this.movimentacoes = dados;
        this.carregando = false;
        this.cdr.detectChanges();
      },
      error: (e) => {
        this.erro = e.error?.error || e.message || 'Falha ao carregar movimentações';
        this.carregando = false;
        this.cdr.detectChanges();
      }
    });
  }

  salvar(): void {
    if (!this.descricao.trim() || this.valor == null || this.valor <= 0 || !this.data) {
      this.erro = 'Preencha todos os campos corretamente (valor maior que zero).';
      this.cdr.detectChanges();
      return;
    }

    const payload: Movimentacao = {
      descricao: this.descricao.trim(),
      tipo: this.tipo,
      categoria: this.categoria,
      valor: Number(this.valor),
      data: this.data
    };

    this.salvando = true;
    this.erro = '';

    if (this.editandoId) {
      this.api.atualizar(this.editandoId, payload).subscribe({
        next: () => {
          this.limparFormulario();
          this.salvando = false;
          this.cdr.detectChanges();
          this.carregar();
        },
        error: (e) => {
          this.erro = e.error?.error || e.message || 'Falha ao atualizar';
          this.salvando = false;
          this.cdr.detectChanges();
        }
      });
    } else {
      this.api.criar(payload).subscribe({
        next: () => {
          this.limparFormulario();
          this.salvando = false;
          this.cdr.detectChanges();
          this.carregar();
        },
        error: (e) => {
          this.erro = e.error?.error || e.message || 'Falha ao cadastrar';
          this.salvando = false;
          this.cdr.detectChanges();
        }
      });
    }
  }

  prepararEdicao(item: Movimentacao): void {
    this.editandoId = item._id || null;
    this.descricao = item.descricao;
    this.tipo = item.tipo;
    this.categoria = item.categoria;
    this.valor = item.valor;
    this.data = item.data;
  }

  limparFormulario(): void {
    this.editandoId = null;
    this.descricao = '';
    this.tipo = 'despesa';
    this.categoria = 'Alimentação';
    this.valor = null;
    this.data = new Date().toISOString().split('T')[0];
  }

  excluir(id?: string): void {
    if (!id) return;
    this.api.excluir(id).subscribe({
      next: () => {
        if (this.editandoId === id) this.limparFormulario();
        this.cdr.detectChanges();
        this.carregar();
      },
      error: (e) => {
        this.erro = e.error?.error || e.message || 'Falha ao excluir';
        this.cdr.detectChanges();
      }
    });
  }

  // Lista filtrada por categoria e tipo
  get movimentacoesFiltradas(): Movimentacao[] {
    return this.movimentacoes.filter((m) => {
      const bateCategoria = this.filtroCategoria === 'TODAS' || m.categoria === this.filtroCategoria;
      const bateTipo = this.filtroTipo === 'TODOS' || m.tipo === this.filtroTipo;
      return bateCategoria && bateTipo;
    });
  }

  // Cálculos financeiros (Receitas, Despesas e Saldo)
  get totalReceitas(): number {
    return this.movimentacoes
      .filter((m) => m.tipo === 'receita')
      .reduce((acc, m) => acc + Number(m.valor), 0);
  }

  get totalDespesas(): number {
    return this.movimentacoes
      .filter((m) => m.tipo === 'despesa')
      .reduce((acc, m) => acc + Number(m.valor), 0);
  }

  get saldo(): number {
    return this.totalReceitas - this.totalDespesas;
  }

  // BÔNUS: Dados agrupados por categoria para o gráfico de pizza
  get dadosGrafico(): ItemGrafico[] {
    const base = this.movimentacoesFiltradas;
    const totalGeral = base.reduce((acc, m) => acc + Number(m.valor), 0);
    if (totalGeral <= 0) return [];

    const mapa = new Map<string, number>();
    for (const m of base) {
      mapa.set(m.categoria, (mapa.get(m.categoria) || 0) + Number(m.valor));
    }

    return Array.from(mapa.entries())
      .map(([categoria, total]) => ({
        categoria,
        total,
        percentual: (total / totalGeral) * 100,
        cor: this.obterCorCategoria(categoria)
      }))
      .sort((a, b) => b.total - a.total);
  }

  // Gera o gradiente cônico CSS para desenhar o gráfico de pizza
  get estiloPizza(): string {
    const dados = this.dadosGrafico;
    if (dados.length === 0) return '#e5e7eb';

    let acumulado = 0;
    const fatias = dados.map((item) => {
      const inicio = acumulado;
      acumulado += item.percentual;
      return `${item.cor} ${inicio.toFixed(2)}% ${acumulado.toFixed(2)}%`;
    });

    return `conic-gradient(${fatias.join(', ')})`;
  }
}