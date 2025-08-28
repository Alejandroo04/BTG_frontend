import { Component, inject, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatNativeDateModule } from '@angular/material/core';

import { TransactionService } from '../../../core/services/transaction.service';
import { AuthService } from '../../../core/services/auth.service';
import { ClientService } from '../../../core/services/client.service';
import { TransactionWithDetails, TransactionType, TransactionHistory } from '../../../core/models';

@Component({
  selector: 'app-transaction-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatFormFieldModule,
    MatSelectModule,
    MatDatepickerModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatNativeDateModule
  ],
  template: `
    <div class="transaction-list-container">
      <div class="header">
        <h1>Historial de Transacciones</h1>
        <p class="subtitle">Revisa todos tus movimientos financieros</p>
      </div>

      <!-- Filters -->
      <mat-card class="filters-card">
        <mat-card-header>
          <mat-card-title>Filtros</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <form [formGroup]="filterForm" class="filter-form">
            <div class="filter-row">
              <mat-form-field appearance="outline">
                <mat-label>Tipo de Transacción</mat-label>
                <mat-select formControlName="type" multiple>
                  <mat-option value="SUBSCRIPTION">Suscripción</mat-option>
                  <mat-option value="CANCELLATION">Cancelación</mat-option>
                  <mat-option value="DEPOSIT">Depósito</mat-option>
                  <mat-option value="WITHDRAWAL">Retiro</mat-option>
                </mat-select>
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Fecha Desde</mat-label>
                <input matInput [matDatepicker]="startPicker" formControlName="startDate">
                <mat-datepicker-toggle matIconSuffix [for]="startPicker"></mat-datepicker-toggle>
                <mat-datepicker #startPicker></mat-datepicker>
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Fecha Hasta</mat-label>
                <input matInput [matDatepicker]="endPicker" formControlName="endDate">
                <mat-datepicker-toggle matIconSuffix [for]="endPicker"></mat-datepicker-toggle>
                <mat-datepicker #endPicker></mat-datepicker>
              </mat-form-field>

              <div class="filter-actions">
                <button mat-raised-button color="primary" (click)="applyFilters()">
                  <mat-icon>filter_list</mat-icon>
                  Aplicar Filtros
                </button>
                <button mat-button (click)="clearFilters()">
                  <mat-icon>clear</mat-icon>
                  Limpiar
                </button>
              </div>
            </div>
          </form>
        </mat-card-content>
      </mat-card>

      <!-- Summary Cards -->
      <div class="summary-cards">
        <mat-card class="summary-card">
          <mat-card-content>
            <div class="summary-content">
              <div class="summary-icon">
                <mat-icon color="primary">trending_up</mat-icon>
              </div>
              <div class="summary-info">
                <h3>{{ totalTransactions }}</h3>
                <p>Total Transacciones</p>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="summary-card">
          <mat-card-content>
            <div class="summary-content">
              <div class="summary-icon">
                <mat-icon color="accent">account_balance_wallet</mat-icon>
              </div>
              <div class="summary-info">
                <h3>{{ currentBalance | currency:'COP ':'symbol':'1.0-0' }}</h3>
                <p>Saldo Actual</p>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="summary-card">
          <mat-card-content>
            <div class="summary-content">
              <div class="summary-icon">
                <mat-icon color="warn">swap_vert</mat-icon>
              </div>
              <div class="summary-info">
                <h3>{{ recentTransactionsCount }}</h3>
                <p>Transacciones del Mes</p>
              </div>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <!-- Transactions Table -->
      <mat-card class="transactions-card">
        <mat-card-header>
          <mat-card-title>Transacciones</mat-card-title>
          <mat-card-subtitle>{{ transactions.length }} transacciones encontradas</mat-card-subtitle>
        </mat-card-header>
        <mat-card-content>
          <div class="loading-container" *ngIf="isLoading">
            <mat-spinner diameter="50"></mat-spinner>
            <p>Cargando transacciones...</p>
          </div>

          <div class="table-container" *ngIf="!isLoading">
            <table mat-table [dataSource]="dataSource" matSort class="transactions-table">
              <!-- Date Column -->
              <ng-container matColumnDef="date">
                <th mat-header-cell *matHeaderCellDef mat-sort-header>Fecha</th>
                <td mat-cell *matCellDef="let transaction">
                  <div class="date-cell">
                    <div class="date">{{ transaction.created_at | date:'MMM d, y' }}</div>
                    <div class="time">{{ transaction.created_at | date:'h:mm a' }}</div>
                  </div>
                </td>
              </ng-container>

              <!-- Type Column -->
              <ng-container matColumnDef="type">
                <th mat-header-cell *matHeaderCellDef mat-sort-header>Tipo</th>
                <td mat-cell *matCellDef="let transaction">
                  <mat-chip [ngClass]="getTypeClass(transaction.transaction_type)">
                    {{ getTypeLabel(transaction.transaction_type) || transaction.transaction_type }}
                  </mat-chip>
                </td>
              </ng-container>

              <!-- Description Column -->
              <ng-container matColumnDef="description">
                <th mat-header-cell *matHeaderCellDef>Descripción</th>
                <td mat-cell *matCellDef="let transaction">
                  <div class="description-cell">
                    <div class="description">{{ transaction.description }}</div>
                    <div class="fund-info" *ngIf="transaction.fund_name">
                      <mat-icon class="fund-icon">account_balance</mat-icon>
                      {{ transaction.fund_name }}
                    </div>
                  </div>
                </td>
              </ng-container>

              <!-- Amount Column -->
              <ng-container matColumnDef="amount">
                <th mat-header-cell *matHeaderCellDef mat-sort-header>Monto</th>
                <td mat-cell *matCellDef="let transaction">
                  <div class="amount-cell" [ngClass]="getAmountClass(transaction.transaction_type)">
                    <span class="amount">
                      {{ getAmountPrefix(transaction.transaction_type) }}{{ transaction.amount | currency:'COP ':'symbol':'1.0-0' }}
                    </span>
                  </div>
                </td>
              </ng-container>

              <!-- Balance Column -->
              <ng-container matColumnDef="balance">
                <th mat-header-cell *matHeaderCellDef>Saldo</th>
                <td mat-cell *matCellDef="let transaction">
                  <div class="balance-cell">
                    <div class="balance-after">{{ transaction.balance_after | currency:'COP ':'symbol':'1.0-0' }}</div>
                    <div class="balance-change" *ngIf="transaction.balance_before !== transaction.balance_after">
                      <small>
                        Desde: {{ transaction.balance_before | currency:'COP':'symbol':'1.0-0' }}
                      </small>
                    </div>
                  </div>
                </td>
              </ng-container>

              <!-- Actions Column -->
              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef>Acciones</th>
                <td mat-cell *matCellDef="let transaction">
                  <button 
                    mat-icon-button 
                    color="primary"
                    (click)="viewTransactionDetails(transaction)"
                    matTooltip="Ver detalles"
                  >
                    <mat-icon>info</mat-icon>
                  </button>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns;" class="transaction-row"></tr>
            </table>

            <mat-paginator 
              #paginator
              [pageSizeOptions]="[10, 25, 50, 100]"
              [pageSize]="25"
              showFirstLastButtons
              aria-label="Seleccionar página de transacciones">
            </mat-paginator>
          </div>

          <!-- Empty State -->
          <div class="empty-state" *ngIf="!isLoading && transactions.length === 0">
            <mat-icon class="empty-icon">receipt_long</mat-icon>
            <h3>No hay transacciones</h3>
            <p>Aún no has realizado ninguna transacción. ¡Comienza invirtiendo en nuestros fondos!</p>
            <button 
              mat-raised-button 
              color="primary" 
              routerLink="/funds"
              class="cta-button"
            >
              <mat-icon>explore</mat-icon>
              Ver Fondos Disponibles
            </button>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .transaction-list-container {
      max-width: 1400px;
      margin: 0 auto;
      padding: 20px;
    }

    .header {
      text-align: center;
      margin-bottom: 40px;
    }

    .header h1 {
      color: var(--btg-primary);
      font-size: 32px;
      font-weight: 600;
      margin-bottom: 8px;
    }

    .subtitle {
      color: var(--btg-text-secondary);
      font-size: 18px;
      margin: 0;
    }

    .filters-card {
      margin-bottom: 24px;
      border-radius: 12px;
    }

    .filter-form {
      margin-top: 16px;
    }

    .filter-row {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr auto;
      gap: 16px;
      align-items: end;
    }

    .filter-actions {
      display: flex;
      gap: 8px;
    }

    .summary-cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
      margin-bottom: 24px;
    }

    .summary-card {
      border-radius: 12px;
      transition: transform 0.2s ease-in-out;
    }

    .summary-card:hover {
      transform: translateY(-2px);
    }

    .summary-content {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .summary-icon mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
    }

    .summary-info h3 {
      font-size: 28px;
      font-weight: 600;
      margin: 0;
      color: var(--btg-primary);
    }

    .summary-info p {
      font-size: 14px;
      color: var(--btg-text-secondary);
      margin: 4px 0 0 0;
    }

    .transactions-card {
      border-radius: 12px;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
    }

    .loading-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 300px;
      gap: 20px;
    }

    .table-container {
      width: 100%;
      overflow-x: auto;
    }

    .transactions-table {
      width: 100%;
      min-width: 800px;
    }

    .transaction-row {
      transition: background-color 0.2s ease-in-out;
    }

    .transaction-row:hover {
      background-color: #f8fafc;
    }

    .date-cell {
      display: flex;
      flex-direction: column;
    }

    .date {
      font-weight: 500;
      color: var(--btg-text);
    }

    .time {
      font-size: 12px;
      color: var(--btg-text-secondary);
    }

    .type-subscription {
      background-color: #dcfce7 !important;
      color: #166534 !important;
    }

    .type-cancellation {
      background-color: #fee2e2 !important;
      color: #991b1b !important;
    }

    .type-deposit {
      background-color: #dbeafe !important;
      color: #1e40af !important;
    }

    .type-withdrawal {
      background-color: #fef3c7 !important;
      color: #92400e !important;
    }

    .description-cell {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .description {
      font-weight: 500;
      color: var(--btg-text);
    }

    .fund-info {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 12px;
      color: var(--btg-text-secondary);
    }

    .fund-icon {
      font-size: 14px;
      width: 14px;
      height: 14px;
    }

    .amount-cell {
      text-align: right;
    }

    .amount {
      font-weight: 600;
      font-size: 16px;
    }

    .amount-positive {
      color: #16a34a;
    }

    .amount-negative {
      color: #dc2626;
    }

    .amount-neutral {
      color: var(--btg-primary);
    }

    .balance-cell {
      text-align: right;
    }

    .balance-after {
      font-weight: 600;
      color: var(--btg-primary);
    }

    .balance-change {
      font-size: 12px;
      color: var(--btg-text-secondary);
      margin-top: 2px;
    }

    .empty-state {
      text-align: center;
      padding: 60px 20px;
      color: var(--btg-text-secondary);
    }

    .empty-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      margin-bottom: 20px;
      opacity: 0.5;
    }

    .empty-state h3 {
      margin: 0 0 8px 0;
      font-size: 24px;
      color: var(--btg-text);
    }

    .empty-state p {
      margin: 0 0 20px 0;
      font-size: 16px;
      line-height: 1.6;
    }

    .cta-button {
      height: 48px;
      font-size: 16px;
      font-weight: 500;
    }

    .cta-button mat-icon {
      margin-right: 8px;
    }

    @media (max-width: 1200px) {
      .filter-row {
        grid-template-columns: 1fr 1fr;
        gap: 12px;
      }

      .filter-actions {
        grid-column: 1 / -1;
        justify-content: flex-end;
      }
    }

    @media (max-width: 768px) {
      .transaction-list-container {
        padding: 10px;
      }

      .header h1 {
        font-size: 24px;
      }

      .subtitle {
        font-size: 16px;
      }

      .summary-cards {
        grid-template-columns: 1fr;
      }

      .filter-row {
        grid-template-columns: 1fr;
      }

      .filter-actions {
        flex-direction: column;
        width: 100%;
      }

      .filter-actions button {
        width: 100%;
      }
    }
  `]
})
export class TransactionListComponent implements OnInit, AfterViewInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  private fb = inject(FormBuilder);
  private transactionService = inject(TransactionService);
  private authService = inject(AuthService);
  private snackBar = inject(MatSnackBar);
  private clientService = inject(ClientService);

  transactions: TransactionWithDetails[] = [];
  dataSource = new MatTableDataSource<TransactionWithDetails>([]);
  displayedColumns: string[] = ['date', 'type', 'description', 'amount', 'balance', 'actions'];
  
  filterForm: FormGroup;
  isLoading = true;
  totalTransactions = 0;
  currentBalance = 0;
  recentTransactionsCount = 0;

  constructor() {
    this.filterForm = this.fb.group({
      type: [[]],
      startDate: [null],
      endDate: [null]
    });
  }

  ngOnInit(): void {
    this.loadTransactions();
    this.loadBalance();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  private loadTransactions(): void {
    const clientId = this.authService.getClientId();
    
    if (!clientId) {
      this.isLoading = false;
      return;
    }

    this.transactionService.getClientTransactions(clientId).subscribe({
      next: (response: TransactionHistory) => {
        this.transactions = response.transactions;
        this.dataSource.data = response.transactions;
        this.totalTransactions = response.total;
        this.calculateRecentTransactions();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading transactions:', error);
        this.isLoading = false;
        this.snackBar.open(
          'Error al cargar las transacciones. Por favor, intenta nuevamente.',
          'Cerrar',
          { duration: 5000 }
        );
      }
    });
  }

  private loadBalance(): void {
    const clientId = this.authService.getClientId();
    if (!clientId) {
      return;
    }
    this.clientService.getClientBalance(clientId).subscribe({
      next: (balance) => {
        this.currentBalance = balance.balance;
      },
      error: (error) => {
        console.error('Error loading balance:', error);
        this.currentBalance = 0;
      }
    });
  }

  private calculateRecentTransactions(): void {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    
    this.recentTransactionsCount = this.transactions.filter(transaction => 
      new Date(transaction.created_at) >= startOfMonth
    ).length;
  }

  applyFilters(): void {
    const filters = this.filterForm.value;
    let filteredData = [...this.transactions];

    // Filter by type - normalize both values for comparison
    if (filters.type && filters.type.length > 0) {
      filteredData = filteredData.filter(transaction => {
        const transactionType = this.normalizeTransactionType(transaction.transaction_type);
        return filters.type.some((filterType: string) => 
          this.normalizeTransactionType(filterType) === transactionType
        );
      });
    }

    // Filter by date range
    if (filters.startDate) {
      const startDate = new Date(filters.startDate);
      filteredData = filteredData.filter(transaction => 
        new Date(transaction.created_at) >= startDate
      );
    }

    if (filters.endDate) {
      const endDate = new Date(filters.endDate);
      endDate.setHours(23, 59, 59, 999); // Include the full end date
      filteredData = filteredData.filter(transaction => 
        new Date(transaction.created_at) <= endDate
      );
    }

    this.dataSource.data = filteredData;
  }

  private normalizeTransactionType(type: TransactionType | string): string {
    if (typeof type === 'string') {
      return type.toUpperCase();
    }
    return type as string;
  }

  clearFilters(): void {
    this.filterForm.reset({
      type: [],
      startDate: null,
      endDate: null
    });
    this.dataSource.data = this.transactions;
  }

  getTypeClass(type: TransactionType | string): string {
    const normalizedType = this.normalizeTransactionType(type);
    switch (normalizedType) {
      case 'SUBSCRIPTION':
        return 'type-subscription';
      case 'CANCELLATION':
        return 'type-cancellation';
      case 'DEPOSIT':
        return 'type-deposit';
      case 'WITHDRAWAL':
        return 'type-withdrawal';
      default:
        return '';
    }
  }

  getTypeIcon(type: TransactionType | string): string {
    const normalizedType = this.normalizeTransactionType(type);
    switch (normalizedType) {
      case 'SUBSCRIPTION':
        return 'trending_up';
      case 'CANCELLATION':
        return 'trending_down';
      case 'DEPOSIT':
        return 'add_circle';
      case 'WITHDRAWAL':
        return 'remove_circle';
      default:
        return 'swap_horiz';
    }
  }

  getTypeLabel(type: TransactionType | string): string {
    const normalizedType = this.normalizeTransactionType(type);
    switch (normalizedType) {
      case 'SUBSCRIPTION':
        return 'Suscripción';
      case 'CANCELLATION':
        return 'Cancelación';
      case 'DEPOSIT':
        return 'Depósito';
      case 'WITHDRAWAL':
        return 'Retiro';
      default:
        return normalizedType;
    }
  }

  getAmountClass(type: TransactionType | string): string {
    const normalizedType = this.normalizeTransactionType(type);
    switch (normalizedType) {
      case 'DEPOSIT':
      case 'CANCELLATION':
        return 'amount-positive';
      case 'SUBSCRIPTION':
      case 'WITHDRAWAL':
        return 'amount-negative';
      default:
        return 'amount-neutral';
    }
  }

  getAmountPrefix(type: TransactionType | string): string {
    const normalizedType = this.normalizeTransactionType(type);
    switch (normalizedType) {
      case 'DEPOSIT':
      case 'CANCELLATION':
        return '+';
      case 'SUBSCRIPTION':
      case 'WITHDRAWAL':
        return '-';
      default:
        return '';
    }
  }

  viewTransactionDetails(transaction: TransactionWithDetails): void {
    this.snackBar.open(
      `Detalles de la transacción: ${transaction.description}`,
      'Cerrar',
      { duration: 3000 }
    );
  }

  getTypeColor(type: TransactionType | string): string {
    const normalizedType = this.normalizeTransactionType(type);
    switch (normalizedType) {
      case 'SUBSCRIPTION':
        return '#1976d2'; // azul
      case 'CANCELLATION':
        return '#d32f2f'; // rojo
      case 'DEPOSIT':
        return '#388e3c'; // verde
      case 'WITHDRAWAL':
        return '#fbc02d'; // amarillo
      default:
        return '#757575';
    }
  }
}