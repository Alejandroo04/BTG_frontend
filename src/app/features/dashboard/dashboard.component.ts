import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';

import { AuthService } from '../../core/services/auth.service';
import { ClientService } from '../../core/services/client.service';
import { SubscriptionService } from '../../core/services/subscription.service';
import { TransactionService } from '../../core/services/transaction.service';
import { 
  User, 
  ClientBalance, 
  SubscriptionWithDetails, 
  TransactionWithDetails 
} from '../../core/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatTableModule,
    MatChipsModule
  ],
  template: `
    <div class="dashboard-container">
      <div class="dashboard-header">
        <h1>¡Bienvenido, {{ currentUser?.username }}!</h1>
        <p class="subtitle">Panel de Control - Plataforma de Inversión BTG Pactual</p>
      </div>

      <div class="loading-container" *ngIf="isLoading">
        <mat-spinner diameter="50"></mat-spinner>
        <p>Cargando información...</p>
      </div>

      <div class="dashboard-content" *ngIf="!isLoading">
        <!-- Balance Card -->
        <mat-card class="dashboard-card balance-card">
          <mat-card-header>
            <div mat-card-avatar class="balance-icon">
              <mat-icon>account_balance_wallet</mat-icon>
            </div>
            <mat-card-title>Balance Disponible</mat-card-title>
            <mat-card-subtitle>Tu saldo actual para inversiones</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <div class="balance-amount">
              <h2>{{ balance?.balance | currency:'COP ':'symbol':'1.0-0' }}</h2>
            </div>
          </mat-card-content>
          <mat-card-actions>
            <button mat-raised-button color="primary" routerLink="/funds">
              <mat-icon>trending_up</mat-icon>
              Invertir Ahora
            </button>
          </mat-card-actions>
        </mat-card>

        <!-- Stats Cards -->
        <div class="stats-grid">
          <mat-card class="dashboard-card stat-card">
            <mat-card-content>
              <div class="stat-content">
                <div class="stat-icon">
                  <mat-icon color="primary">subscriptions</mat-icon>
                </div>
                <div class="stat-info">
                  <h3>{{ activeSubscriptions.length }}</h3>
                  <p>Suscripciones Activas</p>
                </div>
              </div>
            </mat-card-content>
            <mat-card-actions>
              <button mat-button routerLink="/subscriptions" color="primary">
                Ver Detalles
              </button>
            </mat-card-actions>
          </mat-card>

          <mat-card class="dashboard-card stat-card">
            <mat-card-content>
              <div class="stat-content">
                <div class="stat-icon">
                  <mat-icon color="accent">account_balance</mat-icon>
                </div>
                <div class="stat-info">
                  <h3>{{ totalInvested | currency:'COP ':'symbol':'1.0-0' }}</h3>
                  <p>Total Invertido</p>
                </div>
              </div>
            </mat-card-content>
            <mat-card-actions>
              <button mat-button routerLink="/funds" color="accent">
                Ver Fondos
              </button>
            </mat-card-actions>
          </mat-card>

          <mat-card class="dashboard-card stat-card">
            <mat-card-content>
              <div class="stat-content">
                <div class="stat-icon">
                  <mat-icon color="warn">history</mat-icon>
                </div>
                <div class="stat-info">
                  <h3>{{ recentTransactions.length }}</h3>
                  <p>Transacciones Recientes</p>
                </div>
              </div>
            </mat-card-content>
            <mat-card-actions>
              <button mat-button routerLink="/transactions" color="warn">
                Ver Historial
              </button>
            </mat-card-actions>
          </mat-card>
        </div>

        <!-- Active Subscriptions -->
        <mat-card class="dashboard-card" *ngIf="activeSubscriptions.length > 0">
          <mat-card-header>
            <mat-card-title>Suscripciones Activas</mat-card-title>
            <mat-card-subtitle>Tus inversiones actuales</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <div class="subscriptions-grid">
              <div 
                class="subscription-item" 
                *ngFor="let subscription of activeSubscriptions"
              >
                <div class="subscription-info">
                  <h4>{{ subscription.fund_name }}</h4>
                  <p class="amount">{{ subscription.amount | currency:'COP ':'symbol':'1.0-0' }}</p>
                  <p class="date">{{ subscription.created_at | date:'short' }}</p>
                </div>
                <mat-chip class="status-chip status-active">Activa</mat-chip>
              </div>
            </div>
          </mat-card-content>
          <mat-card-actions>
            <button mat-button routerLink="/subscriptions">
              Ver Todas las Suscripciones
            </button>
          </mat-card-actions>
        </mat-card>

        <!-- Recent Transactions -->
        <mat-card class="dashboard-card" *ngIf="recentTransactions.length > 0">
          <mat-card-header>
            <mat-card-title>Transacciones Recientes</mat-card-title>
            <mat-card-subtitle>Últimas 5 transacciones</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <div class="transactions-list">
              <div 
                class="transaction-item" 
                *ngFor="let transaction of recentTransactions"
              >
                <div class="transaction-icon">
                  <mat-icon [color]="getTransactionIconColor(transaction.transaction_type)">
                    {{ getTransactionIcon(transaction.transaction_type) }}
                  </mat-icon>
                </div>
                <div class="transaction-info">
                  <h4>{{ transaction.description }}</h4>
                  <p class="fund-name" *ngIf="transaction.fund_name">
                    {{ transaction.fund_name }}
                  </p>
                  <p class="date">{{ transaction.created_at | date:'short' }}</p>
                </div>
                <div class="transaction-amount">
                  <p 
                    class="amount"
                    [class.positive]="transaction.transaction_type === 'cancellation'"
                    [class.negative]="transaction.transaction_type === 'subscription'"
                  >
                    {{ transaction.transaction_type === 'subscription' ? '-' : '+' }}{{ transaction.amount | currency:'COP ':'symbol':'1.0-0' }}
                  </p>
                </div>
              </div>
            </div>
          </mat-card-content>
          <mat-card-actions>
            <button mat-button routerLink="/transactions">
              Ver Historial Completo
            </button>
          </mat-card-actions>
        </mat-card>

        <!-- Quick Actions -->
        <mat-card class="dashboard-card quick-actions-card">
          <mat-card-header>
            <mat-card-title>Acciones Rápidas</mat-card-title>
            <mat-card-subtitle>¿Qué quieres hacer hoy?</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <div class="quick-actions">
              <button 
                mat-raised-button 
                color="primary" 
                routerLink="/funds"
                class="action-button"
              >
                <mat-icon>add_circle</mat-icon>
                Invertir en Fondos
              </button>
              
              <button 
                mat-raised-button 
                color="accent" 
                routerLink="/subscriptions"
                class="action-button"
              >
                <mat-icon>manage_accounts</mat-icon>
                Gestionar Suscripciones
              </button>
              
              <button 
                mat-raised-button 
                color="warn" 
                routerLink="/transactions"
                class="action-button"
              >
                <mat-icon>receipt_long</mat-icon>
                Ver Transacciones
              </button>
            </div>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 20px;
    }

    .dashboard-header {
      margin-bottom: 30px;
      text-align: center;
    }

    .dashboard-header h1 {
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

    .loading-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 300px;
      gap: 20px;
    }

    .dashboard-content {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .dashboard-card {
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
      border-radius: 12px;
      transition: transform 0.2s ease-in-out;
    }

    .dashboard-card:hover {
      transform: translateY(-2px);
    }

    .balance-card {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }

    .balance-card mat-card-title,
    .balance-card mat-card-subtitle {
      color: white;
    }

    .balance-icon {
      background-color: rgba(255, 255, 255, 0.2);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .balance-icon mat-icon {
      color: white;
      font-size: 28px;
    }

    .balance-amount {
      text-align: center;
      margin: 20px 0;
    }

    .balance-amount h2 {
      font-size: 48px;
      font-weight: 700;
      margin: 0;
    }

    .currency {
      font-size: 16px;
      opacity: 0.9;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 20px;
    }

    .stat-card {
      min-height: 140px;
    }

    .stat-content {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .stat-icon mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
    }

    .stat-info h3 {
      font-size: 28px;
      font-weight: 600;
      margin: 0;
      color: var(--btg-primary);
    }

    .stat-info p {
      font-size: 14px;
      color: var(--btg-text-secondary);
      margin: 4px 0 0 0;
    }

    .subscriptions-grid {
      display: grid;
      gap: 16px;
    }

    .subscription-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      background-color: #f8f9fa;
    }

    .subscription-info h4 {
      margin: 0 0 4px 0;
      font-size: 16px;
      font-weight: 500;
    }

    .subscription-info .amount {
      font-size: 18px;
      font-weight: 600;
      color: var(--btg-primary);
      margin: 4px 0;
    }

    .subscription-info .date {
      font-size: 12px;
      color: var(--btg-text-secondary);
      margin: 0;
    }

    .status-chip {
      font-size: 11px;
      height: 24px;
    }

    .transactions-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .transaction-item {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 12px;
      border-radius: 8px;
      background-color: #f8f9fa;
    }

    .transaction-icon {
      flex-shrink: 0;
    }

    .transaction-info {
      flex-grow: 1;
    }

    .transaction-info h4 {
      margin: 0 0 4px 0;
      font-size: 14px;
      font-weight: 500;
    }

    .transaction-info .fund-name {
      font-size: 12px;
      color: var(--btg-text-secondary);
      margin: 2px 0;
    }

    .transaction-info .date {
      font-size: 11px;
      color: var(--btg-text-secondary);
      margin: 0;
    }

    .transaction-amount {
      flex-shrink: 0;
      text-align: right;
    }

    .transaction-amount .amount {
      font-weight: 600;
      margin: 0;
    }

    .transaction-amount .positive {
      color: var(--btg-success);
    }

    .transaction-amount .negative {
      color: var(--btg-warn);
    }

    .quick-actions {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
    }

    .action-button {
      height: 56px;
      font-size: 14px;
      font-weight: 500;
    }

    .action-button mat-icon {
      margin-right: 8px;
    }

    @media (max-width: 768px) {
      .dashboard-container {
        padding: 10px;
      }

      .dashboard-header h1 {
        font-size: 24px;
      }

      .subtitle {
        font-size: 16px;
      }

      .balance-amount h2 {
        font-size: 36px;
      }

      .stats-grid {
        grid-template-columns: 1fr;
      }

      .subscription-item {
        flex-direction: column;
        align-items: flex-start;
        gap: 8px;
      }

      .quick-actions {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  private authService = inject(AuthService);
  private clientService = inject(ClientService);
  private subscriptionService = inject(SubscriptionService);
  private transactionService = inject(TransactionService);

  currentUser: User | null = null;
  balance: ClientBalance | null = null;
  activeSubscriptions: SubscriptionWithDetails[] = [];
  recentTransactions: TransactionWithDetails[] = [];
  isLoading = true;
  totalInvested = 0;

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.loadDashboardData();
  }

  private loadDashboardData(): void {
    const clientId = this.authService.getClientId();
    
    if (!clientId) {
      this.isLoading = false;
      return;
    }

    // Load all data in parallel
    Promise.all([
      this.loadBalance(clientId),
      this.loadSubscriptions(clientId),
      this.loadTransactions(clientId)
    ]).finally(() => {
      this.isLoading = false;
    });
  }

  private async loadBalance(clientId: string): Promise<void> {
    try {
      this.balance = await this.clientService.getClientBalance(clientId).toPromise() || null;
    } catch (error) {
      console.error('Error loading balance:', error);
    }
  }

  private async loadSubscriptions(clientId: string): Promise<void> {
    try {
      const subscriptions = await this.subscriptionService.getClientSubscriptions(clientId, { limit: 10 }).toPromise() || [];
      this.activeSubscriptions = subscriptions.filter(sub => sub.status === 'active');
      this.totalInvested = this.activeSubscriptions.reduce((total, sub) => total + sub.amount, 0);
    } catch (error) {
      console.error('Error loading subscriptions:', error);
      this.activeSubscriptions = [];
    }
  }

  private async loadTransactions(clientId: string): Promise<void> {
    try {
      const transactionHistory = await this.transactionService.getClientTransactions(clientId, { limit: 5 }).toPromise();
      this.recentTransactions = transactionHistory?.transactions || [];
    } catch (error) {
      console.error('Error loading transactions:', error);
      this.recentTransactions = [];
    }
  }

  getTransactionIcon(type: string): string {
    switch (type) {
      case 'subscription':
        return 'trending_up';
      case 'cancellation':
        return 'trending_down';
      case 'deposit':
        return 'add_circle';
      case 'withdrawal':
        return 'remove_circle';
      default:
        return 'swap_horiz';
    }
  }

  getTransactionIconColor(type: string): string {
    switch (type) {
      case 'subscription':
        return 'primary';
      case 'cancellation':
        return 'accent';
      case 'deposit':
        return 'primary';
      case 'withdrawal':
        return 'warn';
      default:
        return 'primary';
    }
  }
}
