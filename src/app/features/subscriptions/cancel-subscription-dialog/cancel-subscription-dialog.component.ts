import { Component, inject, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBar } from '@angular/material/snack-bar';

import { SubscriptionService } from '../../../core/services/subscription.service';
import { SubscriptionWithDetails } from '../../../core/models';

export interface CancelSubscriptionDialogData {
  subscription: SubscriptionWithDetails;
}

@Component({
  selector: 'app-cancel-subscription-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatCardModule
  ],
  template: `
    <div class="cancel-dialog">
      <div class="dialog-header">
        <mat-icon color="warn" class="warning-icon">warning</mat-icon>
        <h2 mat-dialog-title>Cancelar Suscripción</h2>
      </div>
      
      <mat-dialog-content>
        <div class="subscription-info">
          <mat-card class="info-card">
            <mat-card-content>
              <div class="info-row">
                <span class="label">Fondo:</span>
                <span class="value">{{ data.subscription.fund_name }}</span>
              </div>
              <div class="info-row">
                <span class="label">Monto Invertido:</span>
                <span class="value amount">{{ data.subscription.amount | currency:'COP':'symbol':'1.0-0' }}</span>
              </div>
              <div class="info-row">
                <span class="label">Fecha de Suscripción:</span>
                <span class="value">{{ data.subscription.created_at | date:'medium' }}</span>
              </div>
              <div class="info-row">
                <span class="label">ID de Suscripción:</span>
                <span class="value code">{{ data.subscription.subscription_id }}</span>
              </div>
            </mat-card-content>
          </mat-card>
        </div>

        <div class="warning-message">
          <mat-icon color="warn">info</mat-icon>
          <div class="warning-text">
            <p><strong>¿Estás seguro que deseas cancelar esta suscripción?</strong></p>
            <p>Esta acción no se puede deshacer. Una vez cancelada, no podrás reactivar esta suscripción y deberás crear una nueva si deseas volver a invertir en este fondo.</p>
          </div>
        </div>

        <form [formGroup]="cancelForm" class="cancel-form">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Motivo de Cancelación</mat-label>
            <mat-select formControlName="reason" required>
              <mat-option value="no_longer_interested">Ya no me interesa el fondo</mat-option>
              <mat-option value="financial_needs">Necesito el dinero para otros gastos</mat-option>
              <mat-option value="poor_performance">El fondo no ha tenido el rendimiento esperado</mat-option>
              <mat-option value="diversify_portfolio">Quiero diversificar mi portafolio</mat-option>
              <mat-option value="emergency">Emergencia financiera</mat-option>
              <mat-option value="investment_strategy_change">Cambio en mi estrategia de inversión</mat-option>
              <mat-option value="other">Otro motivo</mat-option>
            </mat-select>
            <mat-error *ngIf="cancelForm.get('reason')?.hasError('required')">
              Por favor selecciona un motivo de cancelación
            </mat-error>
          </mat-form-field>

          <mat-form-field 
            appearance="outline" 
            class="full-width"
            *ngIf="cancelForm.get('reason')?.value === 'other'"
          >
            <mat-label>Especifica el motivo</mat-label>
            <textarea 
              matInput 
              formControlName="customReason"
              placeholder="Describe brevemente el motivo de la cancelación..."
              rows="3"
              maxlength="500"
            ></textarea>
            <mat-hint align="end">
              {{ cancelForm.get('customReason')?.value?.length || 0 }}/500
            </mat-hint>
            <mat-error *ngIf="cancelForm.get('customReason')?.hasError('required')">
              Por favor especifica el motivo
            </mat-error>
            <mat-error *ngIf="cancelForm.get('customReason')?.hasError('maxlength')">
              El motivo no puede exceder 500 caracteres
            </mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Comentarios Adicionales (Opcional)</mat-label>
            <textarea 
              matInput 
              formControlName="comments"
              placeholder="¿Algún comentario o sugerencia para mejorar nuestros servicios?"
              rows="3"
              maxlength="1000"
            ></textarea>
            <mat-hint align="end">
              {{ cancelForm.get('comments')?.value?.length || 0 }}/1000
            </mat-hint>
            <mat-error *ngIf="cancelForm.get('comments')?.hasError('maxlength')">
              Los comentarios no pueden exceder 1000 caracteres
            </mat-error>
          </mat-form-field>
        </form>
      </mat-dialog-content>

      <mat-dialog-actions class="dialog-actions">
        <button 
          mat-button 
          (click)="onCancel()"
          [disabled]="isProcessing"
          class="cancel-button"
        >
          Mantener Suscripción
        </button>
        <button 
          mat-raised-button 
          color="warn"
          (click)="onConfirmCancel()"
          [disabled]="!cancelForm.valid || isProcessing"
          class="confirm-button"
        >
          <mat-spinner diameter="20" *ngIf="isProcessing"></mat-spinner>
          <mat-icon *ngIf="!isProcessing">cancel</mat-icon>
          {{ isProcessing ? 'Cancelando...' : 'Confirmar Cancelación' }}
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .cancel-dialog {
      width: 100%;
      max-width: 600px;
    }

    .dialog-header {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 20px;
      padding: 0 24px;
    }

    .warning-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
    }

    .dialog-header h2 {
      margin: 0;
      color: var(--btg-primary);
      font-size: 24px;
      font-weight: 600;
    }

    .subscription-info {
      margin-bottom: 24px;
    }

    .info-card {
      border-radius: 8px;
      background-color: #f8fafc;
    }

    .info-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
      padding: 4px 0;
    }

    .info-row:last-child {
      margin-bottom: 0;
    }

    .label {
      font-weight: 500;
      color: var(--btg-text-secondary);
      font-size: 14px;
    }

    .value {
      font-weight: 500;
      color: var(--btg-text);
      font-size: 14px;
    }

    .value.amount {
      color: var(--btg-primary);
      font-size: 16px;
      font-weight: 600;
    }

    .value.code {
      font-family: monospace;
      background-color: #e2e8f0;
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 12px;
    }

    .warning-message {
      display: flex;
      gap: 12px;
      padding: 16px;
      background-color: #fef3f2;
      border: 1px solid #fecaca;
      border-radius: 8px;
      margin-bottom: 24px;
    }

    .warning-message mat-icon {
      margin-top: 2px;
      flex-shrink: 0;
    }

    .warning-text p {
      margin: 0 0 8px 0;
      color: var(--btg-text);
      line-height: 1.5;
    }

    .warning-text p:last-child {
      margin-bottom: 0;
    }

    .cancel-form {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .full-width {
      width: 100%;
    }

    .dialog-actions {
      display: flex;
      justify-content: space-between;
      padding: 16px 24px;
      border-top: 1px solid #e2e8f0;
      margin-top: 24px;
    }

    .cancel-button {
      min-width: 150px;
    }

    .confirm-button {
      min-width: 180px;
      position: relative;
    }

    .confirm-button mat-spinner {
      margin-right: 8px;
    }

    .confirm-button mat-icon {
      margin-right: 8px;
    }

    @media (max-width: 600px) {
      .cancel-dialog {
        width: 95vw;
        max-width: none;
      }

      .dialog-header {
        padding: 0 16px;
      }

      .dialog-header h2 {
        font-size: 20px;
      }

      .info-row {
        flex-direction: column;
        align-items: flex-start;
        gap: 4px;
      }

      .dialog-actions {
        flex-direction: column;
        gap: 12px;
        padding: 16px;
      }

      .cancel-button,
      .confirm-button {
        width: 100%;
        min-width: auto;
      }
    }
  `]
})
export class CancelSubscriptionDialogComponent {
  private fb = inject(FormBuilder);
  private subscriptionService = inject(SubscriptionService);
  private snackBar = inject(MatSnackBar);
  private dialogRef = inject(MatDialogRef<CancelSubscriptionDialogComponent>);

  isProcessing = false;
  cancelForm: FormGroup;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: CancelSubscriptionDialogData
  ) {
    this.cancelForm = this.fb.group({
      reason: ['', [Validators.required]],
      customReason: [''],
      comments: ['', [Validators.maxLength(1000)]]
    });

    // Add conditional validation for custom reason
    this.cancelForm.get('reason')?.valueChanges.subscribe(reason => {
      const customReasonControl = this.cancelForm.get('customReason');
      if (reason === 'other') {
        customReasonControl?.setValidators([Validators.required, Validators.maxLength(500)]);
      } else {
        customReasonControl?.clearValidators();
      }
      customReasonControl?.updateValueAndValidity();
    });
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }

  onConfirmCancel(): void {
    if (this.cancelForm.valid && !this.isProcessing) {
      this.isProcessing = true;
      
      const formValue = this.cancelForm.value;
      const reason = formValue.reason === 'other' ? formValue.customReason : this.getReasonText(formValue.reason);
      
      const cancelData: any = {
        subscription_id: this.data.subscription.subscription_id,
        reason: reason,
        comments: formValue.comments || undefined
      };

      this.subscriptionService.cancelSubscription(
        this.data.subscription.client_id,
        this.data.subscription.subscription_id,
        cancelData
      )
        .subscribe({
          next: () => {
            this.isProcessing = false;
            this.dialogRef.close(true);
          },
          error: (error) => {
            console.error('Error cancelling subscription:', error);
            this.isProcessing = false;
            
            let errorMessage = 'Error al cancelar la suscripción. Por favor, intenta nuevamente.';
            if (error.error?.detail) {
              errorMessage = error.error.detail;
            }
            
            this.snackBar.open(errorMessage, 'Cerrar', {
              duration: 5000,
              panelClass: ['error-snackbar']
            });
          }
        });
    }
  }

  private getReasonText(reason: string): string {
    const reasonMap: { [key: string]: string } = {
      'no_longer_interested': 'Ya no me interesa el fondo',
      'financial_needs': 'Necesito el dinero para otros gastos',
      'poor_performance': 'El fondo no ha tenido el rendimiento esperado',
      'diversify_portfolio': 'Quiero diversificar mi portafolio',
      'emergency': 'Emergencia financiera',
      'investment_strategy_change': 'Cambio en mi estrategia de inversión',
      'other': 'Otro motivo'
    };
    
    return reasonMap[reason] || reason;
  }
}
