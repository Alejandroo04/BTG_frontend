import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';

import { ClientService } from '../../../core/services/client.service';
import { FundService } from '../../../core/services/fund.service';
import { SubscriptionService } from '../../../core/services/subscription.service';
import { TransactionService } from '../../../core/services/transaction.service';
import { AuthService } from '../../../core/services/auth.service';

interface AdminStats {
  totalClients: number;
  totalFunds: number;
  totalSubscriptions: number;
  totalTransactions: number;
  totalInvested: number;
}

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatTabsModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="admin-dashboard-container">
      <div class="dashboard-header">
        <h1>Panel de Administración</h1>
        <p class="subtitle">Gestión completa de la plataforma BTG Pactual</p>
      </div>

      <div class="loading-container" *ngIf="isLoading">
        <mat-spinner diameter="50"></mat-spinner>
        <p>Cargando datos del sistema...</p>
      </div>

      <div class="dashboard-content" *ngIf="!isLoading">
        <!-- KPI Cards -->
        <div class="kpi-grid">
          <mat-card class="kpi-card clients-card">
            <mat-card-content>
              <div class="kpi-content">
                <div class="kpi-icon">
                  <mat-icon color="primary">people</mat-icon>
                </div>
                <div class="kpi-info">
                  <h2>{{ stats.totalClients }}</h2>
                  <p>Clientes Registrados</p>
                </div>
              </div>
            </mat-card-content>
          </mat-card>

          <mat-card class="kpi-card funds-card">
            <mat-card-content>
              <div class="kpi-content">
                <div class="kpi-icon">
                  <mat-icon color="accent">account_balance</mat-icon>
                </div>
                <div class="kpi-info">
                  <h2>{{ stats.totalFunds }}</h2>
                  <p>Fondos Disponibles</p>
                </div>
              </div>
            </mat-card-content>
          </mat-card>

          <mat-card class="kpi-card subscriptions-card">
            <mat-card-content>
              <div class="kpi-content">
                <div class="kpi-icon">
                  <mat-icon color="primary">trending_up</mat-icon>
                </div>
                <div class="kpi-info">
                  <h2>{{ stats.totalSubscriptions }}</h2>
                  <p>Suscripciones Activas</p>
                </div>
              </div>
            </mat-card-content>
          </mat-card>

          <mat-card class="kpi-card invested-card">
            <mat-card-content>
              <div class="kpi-content">
                <div class="kpi-icon">
                  <mat-icon color="warn">monetization_on</mat-icon>
                </div>
                <div class="kpi-info">
                  <h2>{{ stats.totalInvested | currency:'COP':'symbol':'1.0-0' }}</h2>
                  <p>Total Invertido</p>
                </div>
              </div>
            </mat-card-content>
          </mat-card>

          <mat-card class="kpi-card transactions-card">
            <mat-card-content>
              <div class="kpi-content">
                <div class="kpi-icon">
                  <mat-icon color="accent">receipt_long</mat-icon>
                </div>
                <div class="kpi-info">
                  <h2>{{ stats.totalTransactions }}</h2>
                  <p>Transacciones Totales</p>
                </div>
              </div>
            </mat-card-content>
          </mat-card>

          <mat-card class="kpi-card growth-card">
            <mat-card-content>
              <div class="kpi-content">
                <div class="kpi-icon">
                  <mat-icon color="primary">show_chart</mat-icon>
                </div>
                <div class="kpi-info">
                  <h2>{{ calculateGrowthPercentage() }}%</h2>
                  <p>Crecimiento Mensual</p>
                </div>
              </div>
            </mat-card-content>
          </mat-card>
        </div>

        <!-- Management Tabs -->
        <mat-card class="management-card">
          <mat-tab-group mat-align-tabs="center" class="management-tabs">
            <mat-tab label="Gestión de Clientes">
              <div class="tab-content">
                <div class="tab-header">
                  <h3>Administrar Clientes</h3>
                  <button mat-raised-button color="primary" (click)="loadAllClients()">
                    <mat-icon>refresh</mat-icon>
                    Actualizar Lista
                  </button>
                </div>
                
                <div class="quick-actions">
                  <button mat-stroked-button color="primary" (click)="exportClientReport()">
                    <mat-icon>download</mat-icon>
                    Exportar Reporte
                  </button>
                  <button mat-stroked-button color="accent" (click)="viewClientAnalytics()">
                    <mat-icon>analytics</mat-icon>
                    Analíticas
                  </button>
                </div>

                <div class="info-message">
                  <mat-icon color="primary">info</mat-icon>
                  <p>Desde aquí puedes administrar todos los clientes registrados en la plataforma, ver sus inversiones y generar reportes detallados.</p>
                </div>
              </div>
            </mat-tab>

            <mat-tab label="Gestión de Fondos">
              <div class="tab-content">
                <div class="tab-header">
                  <h3>Administrar Fondos</h3>
                  <button mat-raised-button color="primary" (click)="loadAllFunds()">
                    <mat-icon>refresh</mat-icon>
                    Actualizar Lista
                  </button>
                </div>
                
                <div class="quick-actions">
                  <button mat-stroked-button color="primary" (click)="createNewFund()">
                    <mat-icon>add</mat-icon>
                    Crear Fondo
                  </button>
                  <button mat-stroked-button color="accent" (click)="manageFundPerformance()">
                    <mat-icon>trending_up</mat-icon>
                    Rendimiento
                  </button>
                </div>

                <div class="info-message">
                  <mat-icon color="primary">info</mat-icon>
                  <p>Administra todos los fondos de inversión, sus características, rendimientos y disponibilidad para los clientes.</p>
                </div>
              </div>
            </mat-tab>

            <mat-tab label="Gestión de Transacciones">
              <div class="tab-content">
                <div class="tab-header">
                  <h3>Monitorear Transacciones</h3>
                  <button mat-raised-button color="primary" (click)="loadAllTransactions()">
                    <mat-icon>refresh</mat-icon>
                    Actualizar Lista
                  </button>
                </div>
                
                <div class="quick-actions">
                  <button mat-stroked-button color="primary" (click)="generateTransactionReport()">
                    <mat-icon>assessment</mat-icon>
                    Generar Reporte
                  </button>
                  <button mat-stroked-button color="warn" (click)="auditTransactions()">
                    <mat-icon>security</mat-icon>
                    Auditoría
                  </button>
                </div>

                <div class="info-message">
                  <mat-icon color="primary">info</mat-icon>
                  <p>Supervisa todas las transacciones del sistema, realiza auditorías y genera reportes financieros detallados.</p>
                </div>
              </div>
            </mat-tab>

            <mat-tab label="Configuración del Sistema">
              <div class="tab-content">
                <div class="tab-header">
                  <h3>Configuración Global</h3>
                  <button mat-raised-button color="primary" (click)="loadSystemConfig()">
                    <mat-icon>settings</mat-icon>
                    Cargar Configuración
                  </button>
                </div>
                
                <div class="quick-actions">
                  <button mat-stroked-button color="primary" (click)="manageUsers()">
                    <mat-icon>admin_panel_settings</mat-icon>
                    Gestionar Usuarios
                  </button>
                  <button mat-stroked-button color="accent" (click)="systemMaintenance()">
                    <mat-icon>build</mat-icon>
                    Mantenimiento
                  </button>
                </div>

                <div class="info-message">
                  <mat-icon color="primary">info</mat-icon>
                  <p>Configura parámetros globales del sistema, gestiona usuarios administradores y realiza tareas de mantenimiento.</p>
                </div>
              </div>
            </mat-tab>
          </mat-tab-group>
        </mat-card>

        <!-- Recent Activity -->
        <mat-card class="activity-card">
          <mat-card-header>
            <mat-card-title>Actividad Reciente del Sistema</mat-card-title>
            <mat-card-subtitle>Últimas transacciones y eventos importantes</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <div class="activity-placeholder">
              <mat-icon class="activity-icon">timeline</mat-icon>
              <h4>Panel de Actividad</h4>
              <p>Aquí se mostrarán las transacciones más recientes, nuevos registros de clientes, cambios en fondos y otros eventos importantes del sistema.</p>
              <button mat-stroked-button color="primary" (click)="loadRecentActivity()">
                <mat-icon>refresh</mat-icon>
                Cargar Actividad
              </button>
            </div>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .admin-dashboard-container {
      max-width: 1400px;
      margin: 0 auto;
      padding: 20px;
    }

    .dashboard-header {
      text-align: center;
      margin-bottom: 40px;
    }

    .dashboard-header h1 {
      color: var(--btg-primary);
      font-size: 36px;
      font-weight: 700;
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
      height: 400px;
      gap: 20px;
    }

    .dashboard-content {
      display: flex;
      flex-direction: column;
      gap: 32px;
    }

    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 24px;
    }

    .kpi-card {
      border-radius: 16px;
      transition: transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out;
      overflow: hidden;
      position: relative;
    }

    .kpi-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
    }

    .kpi-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 4px;
      background: linear-gradient(90deg, var(--btg-primary), var(--btg-accent));
    }

    .kpi-content {
      display: flex;
      align-items: center;
      gap: 20px;
      padding: 8px 0;
    }

    .kpi-icon {
      flex-shrink: 0;
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: linear-gradient(135deg, #f0f4ff, #e0e7ff);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .kpi-icon mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
    }

    .kpi-info h2 {
      font-size: 32px;
      font-weight: 700;
      margin: 0 0 4px 0;
      color: var(--btg-primary);
      line-height: 1;
    }

    .kpi-info p {
      font-size: 14px;
      color: var(--btg-text-secondary);
      margin: 0;
      font-weight: 500;
    }

    .management-card {
      border-radius: 16px;
      overflow: hidden;
    }

    .management-tabs {
      min-height: 400px;
    }

    .tab-content {
      padding: 24px;
    }

    .tab-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
      padding-bottom: 16px;
      border-bottom: 1px solid #e0e7ff;
    }

    .tab-header h3 {
      color: var(--btg-primary);
      font-size: 24px;
      font-weight: 600;
      margin: 0;
    }

    .quick-actions {
      display: flex;
      gap: 12px;
      margin-bottom: 24px;
      flex-wrap: wrap;
    }

    .quick-actions button {
      min-width: 160px;
    }

    .info-message {
      display: flex;
      gap: 12px;
      align-items: flex-start;
      padding: 16px;
      background-color: #f0f4ff;
      border-radius: 8px;
      border-left: 4px solid var(--btg-primary);
    }

    .info-message mat-icon {
      margin-top: 2px;
      flex-shrink: 0;
    }

    .info-message p {
      margin: 0;
      line-height: 1.6;
      color: var(--btg-text);
    }

    .activity-card {
      border-radius: 16px;
    }

    .activity-placeholder {
      text-align: center;
      padding: 40px 20px;
      color: var(--btg-text-secondary);
    }

    .activity-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      margin-bottom: 16px;
      opacity: 0.6;
    }

    .activity-placeholder h4 {
      margin: 0 0 12px 0;
      font-size: 20px;
      color: var(--btg-primary);
    }

    .activity-placeholder p {
      margin: 0 0 24px 0;
      line-height: 1.6;
      max-width: 600px;
      margin-left: auto;
      margin-right: auto;
    }

    @media (max-width: 768px) {
      .admin-dashboard-container {
        padding: 10px;
      }

      .dashboard-header h1 {
        font-size: 28px;
      }

      .subtitle {
        font-size: 16px;
      }

      .kpi-grid {
        grid-template-columns: 1fr;
        gap: 16px;
      }

      .kpi-content {
        gap: 16px;
      }

      .kpi-info h2 {
        font-size: 24px;
      }

      .tab-header {
        flex-direction: column;
        gap: 16px;
        align-items: flex-start;
      }

      .tab-header h3 {
        font-size: 20px;
      }

      .quick-actions {
        flex-direction: column;
      }

      .quick-actions button {
        width: 100%;
        min-width: auto;
      }
    }
  `]
})
export class AdminDashboardComponent implements OnInit {
  private clientService = inject(ClientService);
  private fundService = inject(FundService);
  private subscriptionService = inject(SubscriptionService);
  private transactionService = inject(TransactionService);
  private authService = inject(AuthService);
  private snackBar = inject(MatSnackBar);

  stats: AdminStats = {
    totalClients: 0,
    totalFunds: 0,
    totalSubscriptions: 0,
    totalTransactions: 0,
    totalInvested: 0
  };

  isLoading = true;

  ngOnInit(): void {
    this.loadDashboardStats();
  }

  private loadDashboardStats(): void {
    // Load all stats in parallel
    Promise.all([
      this.loadClientsStats(),
      this.loadFundsStats(),
      this.loadSubscriptionsStats(),
      this.loadTransactionsStats()
    ]).then(() => {
      this.isLoading = false;
    }).catch(error => {
      console.error('Error loading dashboard stats:', error);
      this.isLoading = false;
      this.snackBar.open(
        'Error al cargar las estadísticas del dashboard',
        'Cerrar',
        { duration: 5000 }
      );
    });
  }

  private async loadClientsStats(): Promise<void> {
    // TODO: Implement admin service to get all clients count
    // For now, using placeholder values
    this.stats.totalClients = 127;
  }

  private async loadFundsStats(): Promise<void> {
    try {
      const funds = await this.fundService.getAllFunds().toPromise();
      this.stats.totalFunds = funds?.length || 0;
    } catch (error) {
      console.error('Error loading funds stats:', error);
    }
  }

  private async loadSubscriptionsStats(): Promise<void> {
    // TODO: Implement admin service to get all subscriptions stats
    // For now, using placeholder values
    this.stats.totalSubscriptions = 89;
    this.stats.totalInvested = 15750000;
  }

  private async loadTransactionsStats(): Promise<void> {
    // TODO: Implement admin service to get all transactions count
    // For now, using placeholder values
    this.stats.totalTransactions = 234;
  }

  calculateGrowthPercentage(): number {
    // TODO: Implement actual growth calculation
    return 12.5;
  }

  // Management Actions
  loadAllClients(): void {
    this.snackBar.open('Funcionalidad de gestión de clientes próximamente disponible', 'Cerrar', { duration: 3000 });
  }

  exportClientReport(): void {
    this.snackBar.open('Exportando reporte de clientes...', 'Cerrar', { duration: 3000 });
  }

  viewClientAnalytics(): void {
    this.snackBar.open('Abriendo analíticas de clientes...', 'Cerrar', { duration: 3000 });
  }

  loadAllFunds(): void {
    this.snackBar.open('Funcionalidad de gestión de fondos próximamente disponible', 'Cerrar', { duration: 3000 });
  }

  createNewFund(): void {
    this.snackBar.open('Funcionalidad de creación de fondos próximamente disponible', 'Cerrar', { duration: 3000 });
  }

  manageFundPerformance(): void {
    this.snackBar.open('Funcionalidad de gestión de rendimiento próximamente disponible', 'Cerrar', { duration: 3000 });
  }

  loadAllTransactions(): void {
    this.snackBar.open('Funcionalidad de gestión de transacciones próximamente disponible', 'Cerrar', { duration: 3000 });
  }

  generateTransactionReport(): void {
    this.snackBar.open('Generando reporte de transacciones...', 'Cerrar', { duration: 3000 });
  }

  auditTransactions(): void {
    this.snackBar.open('Iniciando auditoría de transacciones...', 'Cerrar', { duration: 3000 });
  }

  loadSystemConfig(): void {
    this.snackBar.open('Cargando configuración del sistema...', 'Cerrar', { duration: 3000 });
  }

  manageUsers(): void {
    this.snackBar.open('Funcionalidad de gestión de usuarios próximamente disponible', 'Cerrar', { duration: 3000 });
  }

  systemMaintenance(): void {
    this.snackBar.open('Funcionalidad de mantenimiento próximamente disponible', 'Cerrar', { duration: 3000 });
  }

  loadRecentActivity(): void {
    this.snackBar.open('Cargando actividad reciente...', 'Cerrar', { duration: 3000 });
  }
}
