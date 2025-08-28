import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';

import { FundService } from '../../../core/services/fund.service';
import { AuthService } from '../../../core/services/auth.service';
import { Fund } from '../../../core/models';
import { SubscribeFundDialogComponent } from '../subscribe-fund-dialog/subscribe-fund-dialog.component';

@Component({
  selector: 'app-fund-list',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="fund-list-container">
      <div class="header">
        <h1>Catálogo de Fondos de Inversión</h1>
        <p class="subtitle">Descubre las mejores opciones de inversión disponibles</p>
      </div>

      <div class="loading-container" *ngIf="isLoading">
        <mat-spinner diameter="50"></mat-spinner>
        <p>Cargando fondos disponibles...</p>
      </div>

      <div class="funds-grid" *ngIf="!isLoading && funds.length > 0">
        <mat-card 
          class="fund-card" 
          *ngFor="let fund of funds"
          [class.inactive]="!fund.is_active"
        >
          <mat-card-header>
            <div class="fund-icon" mat-card-avatar>
              <mat-icon [color]="fund.category === 'FPV' ? 'primary' : 'accent'">
                {{ getFundIcon(fund.category) }}
              </mat-icon>
            </div>
            <mat-card-title>{{ fund.name }}</mat-card-title>
            <mat-card-subtitle>ID: {{ fund.fund_id }}</mat-card-subtitle>
          </mat-card-header>

          <mat-card-content>
            <div class="fund-details">
              <div class="detail-item">
                <span class="label">Categoría:</span>
                <mat-chip 
                  [color]="fund.category === 'FPV' ? 'primary' : 'accent'"
                  selected
                >
                  {{ fund.category }}
                </mat-chip>
              </div>

              <div class="detail-item">
                <span class="label">Monto Mínimo:</span>
                <span class="amount">
                  {{ fund.minimum_amount | currency:'COP':'symbol':'1.0-0' }}
                </span>
              </div>

              <div class="detail-item">
                <span class="label">Estado:</span>
                <mat-chip 
                  [class]="fund.is_active ? 'status-active' : 'status-inactive'"
                >
                  {{ fund.is_active ? 'Activo' : 'Inactivo' }}
                </mat-chip>
              </div>

              <div class="detail-item">
                <span class="label">Fecha de Creación:</span>
                <span class="date">{{ fund.created_at | date:'short' }}</span>
              </div>
            </div>

            <div class="fund-description">
              <h4>Descripción del Fondo</h4>
              <p>
                {{ getFundDescription(fund.category) }}
              </p>
            </div>
          </mat-card-content>

          <mat-card-actions align="end">
            <button 
              mat-button 
              color="primary"
              (click)="viewFundDetails(fund)"
              [disabled]="!fund.is_active"
            >
              <mat-icon>info</mat-icon>
              Detalles
            </button>

            <button 
              mat-raised-button 
              color="primary"
              (click)="openSubscribeDialog(fund)"
              [disabled]="!fund.is_active || !canInvest"
            >
              <mat-icon>add_circle</mat-icon>
              Invertir
            </button>
          </mat-card-actions>
        </mat-card>
      </div>

      <div class="empty-state" *ngIf="!isLoading && funds.length === 0">
        <mat-icon class="empty-icon">account_balance</mat-icon>
        <h3>No hay fondos disponibles</h3>
        <p>Actualmente no hay fondos de inversión disponibles.</p>
      </div>

      <!-- Fund Categories Info -->
      <mat-card class="info-card" *ngIf="!isLoading">
        <mat-card-header>
          <mat-card-title>Tipos de Fondos</mat-card-title>
          <mat-card-subtitle>Conoce las categorías disponibles</mat-card-subtitle>
        </mat-card-header>
        <mat-card-content>
          <div class="categories-info">
            <div class="category-item">
              <div class="category-header">
                <mat-icon color="primary">trending_up</mat-icon>
                <h4>FPV (Fondo de Pensiones Voluntarias)</h4>
              </div>
              <p>
                Fondos diseñados para complementar tu pensión obligatoria, 
                con beneficios tributarios y flexibilidad en los aportes.
              </p>
            </div>

            <div class="category-item">
              <div class="category-header">
                <mat-icon color="accent">account_balance</mat-icon>
                <h4>FIC (Fondo de Inversión Colectiva)</h4>
              </div>
              <p>
                Fondos que reúnen recursos de múltiples inversionistas para 
                invertir en una cartera diversificada de activos financieros.
              </p>
            </div>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .fund-list-container {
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

    .funds-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
      gap: 24px;
      margin-bottom: 40px;
    }

    .fund-card {
      transition: transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out;
      border-radius: 12px;
    }

    .fund-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
    }

    .fund-card.inactive {
      opacity: 0.6;
      background-color: #f5f5f5;
    }

    .fund-icon {
      background-color: #f0f4ff;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
    }

    .fund-icon mat-icon {
      font-size: 28px;
      width: 28px;
      height: 28px;
    }

    .fund-details {
      margin: 20px 0;
    }

    .detail-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
      padding: 8px 0;
      border-bottom: 1px solid #f0f0f0;
    }

    .detail-item:last-child {
      border-bottom: none;
      margin-bottom: 0;
    }

    .label {
      font-weight: 500;
      color: var(--btg-text-secondary);
    }

    .amount {
      font-weight: 600;
      color: var(--btg-primary);
      font-size: 16px;
    }

    .date {
      font-size: 14px;
      color: var(--btg-text-secondary);
    }

    .status-active {
      background-color: #dcfce7 !important;
      color: #166534 !important;
    }

    .status-inactive {
      background-color: #fee2e2 !important;
      color: #991b1b !important;
    }

    .fund-description {
      margin-top: 20px;
      padding-top: 16px;
      border-top: 1px solid #e0e0e0;
    }

    .fund-description h4 {
      margin: 0 0 8px 0;
      font-size: 16px;
      font-weight: 500;
      color: var(--btg-primary);
    }

    .fund-description p {
      margin: 0;
      font-size: 14px;
      line-height: 1.5;
      color: var(--btg-text-secondary);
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
    }

    .info-card {
      margin-top: 40px;
      border-radius: 12px;
    }

    .categories-info {
      display: grid;
      gap: 20px;
    }

    .category-item {
      padding: 20px;
      border-radius: 8px;
      background-color: #f8f9fa;
    }

    .category-header {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 12px;
    }

    .category-header h4 {
      margin: 0;
      font-size: 18px;
      font-weight: 500;
      color: var(--btg-primary);
    }

    .category-item p {
      margin: 0;
      line-height: 1.6;
      color: var(--btg-text-secondary);
    }

    @media (max-width: 768px) {
      .fund-list-container {
        padding: 10px;
      }

      .header h1 {
        font-size: 24px;
      }

      .subtitle {
        font-size: 16px;
      }

      .funds-grid {
        grid-template-columns: 1fr;
        gap: 16px;
      }

      .detail-item {
        flex-direction: column;
        align-items: flex-start;
        gap: 4px;
      }
    }
  `]
})
export class FundListComponent implements OnInit {
  private fundService = inject(FundService);
  private authService = inject(AuthService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  funds: Fund[] = [];
  isLoading = true;
  canInvest = false;

  ngOnInit(): void {
    this.canInvest = this.authService.isUser();
    this.loadFunds();
  }

  private loadFunds(): void {
    this.fundService.getAllFunds().subscribe({
      next: (funds) => {
        this.funds = funds;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading funds:', error);
        this.isLoading = false;
        this.snackBar.open(
          'Error al cargar los fondos. Por favor, intenta nuevamente.',
          'Cerrar',
          { duration: 5000 }
        );
      }
    });
  }

  getFundIcon(category: string): string {
    switch (category) {
      case 'FPV':
        return 'savings';
      case 'FIC':
        return 'account_balance';
      default:
        return 'monetization_on';
    }
  }

  getFundDescription(category: string): string {
    switch (category) {
      case 'FPV':
        return 'Fondo de Pensiones Voluntarias que te permite ahorrar para el futuro con beneficios tributarios y flexibilidad en los aportes.';
      case 'FIC':
        return 'Fondo de Inversión Colectiva que diversifica tu inversión en múltiples activos financieros para optimizar el rendimiento.';
      default:
        return 'Fondo de inversión con características especiales adaptadas a diferentes perfiles de riesgo.';
    }
  }

  viewFundDetails(fund: Fund): void {
    // TODO: Implement fund details view
    this.snackBar.open(
      `Detalles del fondo: ${fund.name}`,
      'Cerrar',
      { duration: 3000 }
    );
  }

  openSubscribeDialog(fund: Fund): void {
    const dialogRef = this.dialog.open(SubscribeFundDialogComponent, {
      width: '500px',
      data: { fund }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.snackBar.open(
          '¡Suscripción realizada exitosamente!',
          'Cerrar',
          {
            duration: 5000,
            panelClass: ['success-snackbar']
          }
        );
      }
    });
  }
}
