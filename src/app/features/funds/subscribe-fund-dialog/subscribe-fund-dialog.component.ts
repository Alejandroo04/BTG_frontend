import { Component, inject, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatSelectModule } from '@angular/material/select';

import { SubscriptionService } from '../../../core/services/subscription.service';
import { ClientService } from '../../../core/services/client.service';
import { AuthService } from '../../../core/services/auth.service';
import { Fund, ClientBalance, SubscribeRequest } from '../../../core/models';

@Component({
  selector: 'app-subscribe-fund-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSelectModule
  ],
  template: `
    <div class="dialog-container">
      <div class="dialog-header">
        <h2 mat-dialog-title>Invertir en Fondo</h2>
        <button 
          mat-icon-button 
          mat-dialog-close
          class="close-button"
        >
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <mat-dialog-content>
        <div class="fund-info">
          <div class="fund-header">
            <mat-icon [color]="fund.category === 'FPV' ? 'primary' : 'accent'">
              {{ getFundIcon(fund.category) }}
            </mat-icon>
            <div class="fund-details">
              <h3>{{ fund.name }}</h3>
              <p class="fund-category">{{ fund.category }}</p>
            </div>
          </div>

          <div class="fund-specs">
            <div class="spec-item">
              <span class="label">Monto Mínimo:</span>
              <span class="value">{{ fund.minimum_amount | currency:'COP':'symbol':'1.0-0' }}</span>
            </div>
            <div class="spec-item" *ngIf="clientBalance">
              <span class="label">Tu Balance:</span>
              <span class="value">{{ clientBalance.balance | currency:'COP':'symbol':'1.0-0' }}</span>
            </div>
          </div>
        </div>

        <form [formGroup]="subscribeForm" (ngSubmit)="onSubmit()">
          <mat-form-field class="form-field" appearance="outline">
            <mat-label>Monto a Invertir</mat-label>
            <input
              matInput
              type="number"
              formControlName="amount"
              placeholder="Ingresa el monto"
              [min]="fund.minimum_amount"
            />
            <span matPrefix>$&nbsp;</span>
            <span matSuffix>COP</span>
            <mat-hint>
              Monto mínimo: {{ fund.minimum_amount | currency:'COP':'symbol':'1.0-0' }}
            </mat-hint>
            <mat-error *ngIf="subscribeForm.get('amount')?.hasError('required')">
              El monto es obligatorio
            </mat-error>
            <mat-error *ngIf="subscribeForm.get('amount')?.hasError('min')">
              El monto debe ser mayor o igual al mínimo requerido
            </mat-error>
            <mat-error *ngIf="subscribeForm.get('amount')?.hasError('max')">
              El monto excede tu balance disponible
            </mat-error>
            <mat-error *ngIf="subscribeForm.get('amount')?.hasError('pattern')">
              Ingresa un monto válido
            </mat-error>
          </mat-form-field>

          <mat-form-field class="form-field" appearance="outline">
            <mat-label>Preferencia de Notificación</mat-label>
            <mat-select formControlName="notification_preference" required>
              <mat-option value="email">Email</mat-option>
              <mat-option value="sms">SMS</mat-option>
            </mat-select>
          </mat-form-field>

          <div class="investment-summary" *ngIf="subscribeForm.get('amount')?.value">
            <h4>Resumen de la Inversión</h4>
            <div class="summary-item">
              <span>Fondo:</span>
              <span>{{ fund.name }}</span>
            </div>
            <div class="summary-item">
              <span>Monto a Invertir:</span>
              <span class="amount">{{ subscribeForm.get('amount')?.value | currency:'COP':'symbol':'1.0-0' }}</span>
            </div>
            <div class="summary-item" *ngIf="clientBalance">
              <span>Balance Restante:</span>
              <span class="remaining-balance">
                {{ getRemainingBalance() | currency:'COP':'symbol':'1.0-0' }}
              </span>
            </div>
          </div>

          <div class="important-notice">
            <mat-icon color="warn">info</mat-icon>
            <div class="notice-content">
              <h4>Información Importante</h4>
              <ul>
                <li>La inversión se realizará inmediatamente después de confirmar.</li>
                <li>El monto será descontado de tu balance disponible.</li>
                <li>Podrás cancelar la suscripción en cualquier momento.</li>
                <li>Al cancelar, el monto será devuelto a tu balance.</li>
              </ul>
            </div>
          </div>
        </form>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button 
          mat-button 
          mat-dialog-close
          [disabled]="isLoading"
        >
          Cancelar
        </button>
        <button 
          mat-raised-button 
          color="primary"
          (click)="onSubmit()"
          [disabled]="subscribeForm.invalid || isLoading"
        >
          <mat-spinner diameter="16" *ngIf="isLoading"></mat-spinner>
          <span *ngIf="!isLoading">Confirmar Inversión</span>
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .dialog-container {
      max-width: 500px;
      width: 100%;
    }

    .dialog-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0 0 16px 0;
      border-bottom: 1px solid #e0e0e0;
    }

    .close-button {
      position: absolute;
      top: 8px;
      right: 8px;
    }

    .fund-info {
      margin: 20px 0;
      padding: 16px;
      background-color: #f8f9fa;
      border-radius: 8px;
    }

    .fund-header {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 16px;
    }

    .fund-header mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
    }

    .fund-details h3 {
      margin: 0 0 4px 0;
      font-size: 18px;
      font-weight: 500;
      color: var(--btg-primary);
    }

    .fund-category {
      margin: 0;
      font-size: 14px;
      color: var(--btg-text-secondary);
      font-weight: 500;
    }

    .fund-specs {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .spec-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 4px 0;
    }

    .spec-item .label {
      font-size: 14px;
      color: var(--btg-text-secondary);
    }

    .spec-item .value {
      font-weight: 600;
      color: var(--btg-primary);
    }

    .form-field {
      width: 100%;
      margin: 20px 0;
    }

    .investment-summary {
      margin: 20px 0;
      padding: 16px;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      background-color: #f8fffe;
    }

    .investment-summary h4 {
      margin: 0 0 12px 0;
      font-size: 16px;
      font-weight: 500;
      color: var(--btg-primary);
    }

    .summary-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
      padding: 4px 0;
    }

    .summary-item:last-child {
      margin-bottom: 0;
      padding-top: 8px;
      border-top: 1px solid #e0e0e0;
    }

    .summary-item .amount {
      font-weight: 600;
      color: var(--btg-primary);
      font-size: 16px;
    }

    .remaining-balance {
      font-weight: 600;
      color: var(--btg-success);
    }

    .important-notice {
      display: flex;
      gap: 12px;
      padding: 16px;
      background-color: #fff3cd;
      border: 1px solid #ffeaa7;
      border-radius: 8px;
      margin: 20px 0;
    }

    .notice-content h4 {
      margin: 0 0 8px 0;
      font-size: 14px;
      font-weight: 500;
      color: #856404;
    }

    .notice-content ul {
      margin: 0;
      padding-left: 16px;
      font-size: 13px;
      color: #856404;
      line-height: 1.4;
    }

    .notice-content li {
      margin-bottom: 4px;
    }

    mat-dialog-actions {
      padding: 16px 0 0 0;
      margin: 0;
    }

    mat-spinner {
      margin-right: 8px;
    }

    @media (max-width: 480px) {
      .dialog-container {
        width: 95vw;
        max-width: none;
      }

      .fund-header {
        flex-direction: column;
        text-align: center;
        gap: 8px;
      }

      .spec-item {
        flex-direction: column;
        align-items: flex-start;
        gap: 2px;
      }
    }
  `]
})
export class SubscribeFundDialogComponent {
  private fb = inject(FormBuilder);
  private subscriptionService = inject(SubscriptionService);
  private clientService = inject(ClientService);
  private authService = inject(AuthService);
  private snackBar = inject(MatSnackBar);
  private dialogRef = inject(MatDialogRef<SubscribeFundDialogComponent>);

  fund: Fund;
  subscribeForm: FormGroup;
  clientBalance: ClientBalance | null = null;
  isLoading = false;

  constructor(@Inject(MAT_DIALOG_DATA) public data: { fund: Fund }) {
    this.fund = data.fund;
    
    this.subscribeForm = this.fb.group({
      amount: ['', [
        Validators.required,
        Validators.min(this.fund.minimum_amount),
        Validators.pattern(/^[\d]+(\.\d{1,2})?$/)
      ]],
      notification_preference: ['email', Validators.required]
    });

    this.loadClientBalance();
  }

  private loadClientBalance(): void {
    const clientId = this.authService.getClientId();
    if (!clientId) return;

    this.clientService.getClientBalance(clientId).subscribe({
      next: (balance) => {
        this.clientBalance = balance;
        // Update max validator based on available balance
        const amountControl = this.subscribeForm.get('amount');
        amountControl?.setValidators([
          Validators.required,
          Validators.min(this.fund.minimum_amount),
          Validators.max(balance.balance),
          Validators.pattern(/^\d+(\.\d{1,2})?$/)
        ]);
        amountControl?.updateValueAndValidity();
      },
      error: (error) => {
        console.error('Error loading balance:', error);
        this.snackBar.open(
          'Error al cargar el balance. Por favor, intenta nuevamente.',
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

  getRemainingBalance(): number {
    const amount = this.subscribeForm.get('amount')?.value || 0;
    return (this.clientBalance?.balance || 0) - amount;
  }

  onSubmit(): void {
    if (this.subscribeForm.valid) {
      this.isLoading = true;
      const clientId = this.authService.getClientId();
      if (!clientId) {
        this.snackBar.open('Error: Cliente no identificado', 'Cerrar', { duration: 5000 });
        this.isLoading = false;
        return;
      }
      // Actualizar preferencia antes de suscribirse
      const newPreference = this.subscribeForm.get('notification_preference')?.value;
      this.clientService.updateClient(clientId, { notification_preference: newPreference }).subscribe({
        next: () => {
          const subscribeData: SubscribeRequest = {
            fund_id: this.fund.fund_id,
            amount: this.subscribeForm.get('amount')?.value
          };
          this.subscriptionService.subscribeToFund(clientId, subscribeData).subscribe({
            next: (response) => {
              this.isLoading = false;
              this.dialogRef.close(true);
            },
            error: (error) => {
              this.isLoading = false;
              let errorMessage = 'Error al procesar la inversión. Por favor, intenta nuevamente.';
              if (error.error?.detail) {
                errorMessage = error.error.detail;
              }
              this.snackBar.open(errorMessage, 'Cerrar', {
                duration: 5000,
                panelClass: ['error-snackbar']
              });
            }
          });
        },
        error: () => {
          this.isLoading = false;
          this.snackBar.open('No se pudo actualizar la preferencia de notificación', 'Cerrar', { duration: 5000 });
        }
      });
    }
  }
}
