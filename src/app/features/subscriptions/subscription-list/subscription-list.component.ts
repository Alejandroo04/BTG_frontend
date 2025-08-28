import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';

import { SubscriptionService } from '../../../core/services/subscription.service';
import { AuthService } from '../../../core/services/auth.service';
import { SubscriptionWithDetails } from '../../../core/models';
import { CancelSubscriptionDialogComponent } from '../cancel-subscription-dialog/cancel-subscription-dialog.component';

@Component({
  selector: 'app-subscription-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatTableModule,
    MatPaginatorModule
  ],
  template: `
    <div class="subscription-list-container">
      <div class="header">
        <h1>Mis Suscripciones</h1>
        <p class="subtitle">Gestiona tus inversiones en fondos</p>
      </div>

      <div class="loading-container" *ngIf="isLoading">
        <mat-spinner diameter="50"></mat-spinner>
        <p>Cargando suscripciones...</p>
      </div>

      <div class="subscriptions-content" *ngIf="!isLoading">
        <!-- Summary Cards -->
        <div class="summary-cards">
          <mat-card class="summary-card active-card">
            <mat-card-content>
              <div class="summary-content">
                <div class="summary-icon">
                  <mat-icon color="primary">trending_up</mat-icon>
                </div>
                <div class="summary-info">
                  <h3>{{ activeSubscriptions.length }}</h3>
                  <p>Suscripciones Activas</p>
                </div>
              </div>
            </mat-card-content>
          </mat-card>

          <mat-card class="summary-card investment-card">
            <mat-card-content>
              <div class="summary-content">
                <div class="summary-icon">
                  <mat-icon color="accent">account_balance</mat-icon>
                </div>
                <div class="summary-info">
                  <h3>{{ totalInvested | currency:'COP':'symbol':'1.0-0' }}</h3>
                  <p>Total Invertido</p>
                </div>
              </div>
            </mat-card-content>
          </mat-card>

          <mat-card class="summary-card cancelled-card">
            <mat-card-content>
              <div class="summary-content">
                <div class="summary-icon">
                  <mat-icon color="warn">cancel</mat-icon>
                </div>
                <div class="summary-info">
                  <h3>{{ cancelledSubscriptions.length }}</h3>
                  <p>Suscripciones Canceladas</p>
                </div>
              </div>
            </mat-card-content>
          </mat-card>
        </div>

        <!-- Active Subscriptions -->
        <mat-card class="subscriptions-card" *ngIf="activeSubscriptions.length > 0">
          <mat-card-header>
            <mat-card-title>Suscripciones Activas</mat-card-title>
            <mat-card-subtitle>Tus inversiones vigentes</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <div class="subscriptions-grid">
              <div 
                class="subscription-item active-subscription" 
                *ngFor="let subscription of activeSubscriptions"
              >
                <div class="subscription-header">
                  <div class="subscription-info">
                    <h4>{{ subscription.fund_name }}</h4>
                    <p class="subscription-id">ID: {{ subscription.subscription_id }}</p>
                  </div>
                  <mat-chip class="status-chip status-active">Activa</mat-chip>
                </div>

                <div class="subscription-details">
                  <div class="detail-row">
                    <span class="label">Monto Invertido:</span>
                    <span class="amount">{{ subscription.amount | currency:'COP':'symbol':'1.0-0' }}</span>
                  </div>
                  <div class="detail-row">
                    <span class="label">Fecha de Suscripción:</span>
                    <span class="date">{{ subscription.created_at | date:'medium' }}</span>
                  </div>
                  <div class="detail-row">
                    <span class="label">Fondo ID:</span>
                    <span class="fund-id">{{ subscription.fund_id }}</span>
                  </div>
                </div>

                <div class="subscription-actions">
                  <button 
                    mat-button 
                    color="primary"
                    (click)="viewSubscriptionDetails(subscription)"
                  >
                    <mat-icon>info</mat-icon>
                    Detalles
                  </button>
                  <button 
                    mat-raised-button 
                    color="warn"
                    (click)="openCancelDialog(subscription)"
                  >
                    <mat-icon>cancel</mat-icon>
                    Cancelar
                  </button>
                </div>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <!-- Cancelled Subscriptions -->
        <mat-card 
          class="subscriptions-card" 
          *ngIf="cancelledSubscriptions.length > 0"
        >
          <mat-card-header>
            <mat-card-title>Suscripciones Canceladas</mat-card-title>
            <mat-card-subtitle>Historial de inversiones canceladas</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <div class="subscriptions-grid">
              <div 
                class="subscription-item cancelled-subscription" 
                *ngFor="let subscription of cancelledSubscriptions"
              >
                <div class="subscription-header">
                  <div class="subscription-info">
                    <h4>{{ subscription.fund_name }}</h4>
                    <p class="subscription-id">ID: {{ subscription.subscription_id }}</p>
                  </div>
                  <mat-chip class="status-chip status-cancelled">Cancelada</mat-chip>
                </div>

                <div class="subscription-details">
                  <div class="detail-row">
                    <span class="label">Monto Invertido:</span>
                    <span class="amount">{{ subscription.amount | currency:'COP':'symbol':'1.0-0' }}</span>
                  </div>
                  <div class="detail-row">
                    <span class="label">Fecha de Suscripción:</span>
                    <span class="date">{{ subscription.created_at | date:'medium' }}</span>
                  </div>
                  <div class="detail-row">
                    <span class="label">Fecha de Cancelación:</span>
                    <span class="date">{{ subscription.cancelled_at | date:'medium' }}</span>
                  </div>
                  <div class="detail-row" *ngIf="subscription.cancellation_reason">
                    <span class="label">Motivo:</span>
                    <span class="reason">{{ subscription.cancellation_reason }}</span>
                  </div>
                </div>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <!-- Empty State -->
        <div class="empty-state" *ngIf="subscriptions.length === 0">
          <mat-icon class="empty-icon">subscriptions</mat-icon>
          <h3>No tienes suscripciones</h3>
          <p>Aún no has invertido en ningún fondo. ¡Explora nuestro catálogo de fondos!</p>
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
      </div>
    </div>
  `,
  styles: [`
    .subscription-list-container {
      max-width: 1200px;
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

    .loading-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 300px;
      gap: 20px;
    }

    .subscriptions-content {
      display: flex;
      flex-direction: column;
      gap: 24px;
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

    .subscriptions-card {
      border-radius: 12px;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
    }

    .subscriptions-grid {
      display: grid;
      gap: 16px;
    }

    .subscription-item {
      padding: 20px;
      border-radius: 8px;
      border: 1px solid #e0e0e0;
      transition: box-shadow 0.2s ease-in-out;
    }

    .subscription-item:hover {
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
    }

    .active-subscription {
      background-color: #f0f9ff;
      border-color: #0ea5e9;
    }

    .cancelled-subscription {
      background-color: #fef2f2;
      border-color: #fca5a5;
    }

    .subscription-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 16px;
    }

    .subscription-info h4 {
      margin: 0 0 4px 0;
      font-size: 18px;
      font-weight: 500;
      color: var(--btg-primary);
    }

    .subscription-id {
      margin: 0;
      font-size: 12px;
      color: var(--btg-text-secondary);
      font-family: monospace;
    }

    .status-chip {
      font-size: 11px;
      height: 24px;
    }

    .status-active {
      background-color: #dcfce7 !important;
      color: #166534 !important;
    }

    .status-cancelled {
      background-color: #fee2e2 !important;
      color: #991b1b !important;
    }

    .subscription-details {
      margin-bottom: 20px;
    }

    .detail-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
      padding: 4px 0;
    }

    .detail-row:last-child {
      margin-bottom: 0;
    }

    .label {
      font-size: 14px;
      color: var(--btg-text-secondary);
      font-weight: 500;
    }

    .amount {
      font-size: 16px;
      font-weight: 600;
      color: var(--btg-primary);
    }

    .date {
      font-size: 14px;
      color: var(--btg-text);
    }

    .fund-id {
      font-size: 14px;
      color: var(--btg-text);
      font-family: monospace;
    }

    .reason {
      font-size: 14px;
      color: var(--btg-text);
      font-style: italic;
    }

    .subscription-actions {
      display: flex;
      gap: 12px;
      justify-content: flex-end;
    }

    .subscription-actions button {
      min-width: 100px;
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

    @media (max-width: 768px) {
      .subscription-list-container {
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

      .subscription-header {
        flex-direction: column;
        gap: 8px;
        align-items: flex-start;
      }

      .detail-row {
        flex-direction: column;
        align-items: flex-start;
        gap: 2px;
      }

      .subscription-actions {
        flex-direction: column;
      }

      .subscription-actions button {
        width: 100%;
      }
    }
  `]
})
export class SubscriptionListComponent implements OnInit {
  private subscriptionService = inject(SubscriptionService);
  private authService = inject(AuthService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  subscriptions: SubscriptionWithDetails[] = [];
  activeSubscriptions: SubscriptionWithDetails[] = [];
  cancelledSubscriptions: SubscriptionWithDetails[] = [];
  totalInvested = 0;
  isLoading = true;

  ngOnInit(): void {
    this.loadSubscriptions();
  }

  private loadSubscriptions(): void {
    const clientId = this.authService.getClientId();
    
    if (!clientId) {
      this.isLoading = false;
      return;
    }

    this.subscriptionService.getClientSubscriptions(clientId).subscribe({
      next: (subscriptions) => {
        this.subscriptions = subscriptions;
        this.activeSubscriptions = subscriptions.filter(sub => sub.status === 'active');
        this.cancelledSubscriptions = subscriptions.filter(sub => sub.status === 'cancelled');
        this.totalInvested = this.activeSubscriptions.reduce((total, sub) => total + sub.amount, 0);
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading subscriptions:', error);
        this.isLoading = false;
        this.snackBar.open(
          'Error al cargar las suscripciones. Por favor, intenta nuevamente.',
          'Cerrar',
          { duration: 5000 }
        );
      }
    });
  }

  viewSubscriptionDetails(subscription: SubscriptionWithDetails): void {
    // TODO: Implement subscription details view
    this.snackBar.open(
      `Detalles de la suscripción: ${subscription.fund_name}`,
      'Cerrar',
      { duration: 3000 }
    );
  }

  openCancelDialog(subscription: SubscriptionWithDetails): void {
    const dialogRef = this.dialog.open(CancelSubscriptionDialogComponent, {
      width: '600px',
      data: { subscription }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.snackBar.open(
          '¡Suscripción cancelada exitosamente!',
          'Cerrar',
          {
            duration: 5000,
            panelClass: ['success-snackbar']
          }
        );
        // Reload subscriptions
        this.loadSubscriptions();
      }
    });
  }
}
