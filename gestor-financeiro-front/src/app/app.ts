import { Component } from '@angular/core';
import { GestorFinanceiro } from './components/gestor-financeiro/gestor-financeiro';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [GestorFinanceiro],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App { }