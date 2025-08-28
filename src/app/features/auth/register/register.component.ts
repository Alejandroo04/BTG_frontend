import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';

import { AuthService } from '../../../core/services/auth.service';
import { ClientService } from '../../../core/services/client.service';
import { RegisterRequest, UserRole, Client } from '../../../core/models';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatCardModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="register-container">
      <mat-card class="register-card">
        <mat-card-header>
          <div class="header-content">
            <img src="assets/btg-logo.png" alt="BTG Pactual" class="logo" />
            <mat-card-title>Crear Cuenta</mat-card-title>
            <mat-card-subtitle>Únete a la Plataforma de Inversión BTG Pactual</mat-card-subtitle>
          </div>
        </mat-card-header>

        <mat-card-content>
          <form [formGroup]="registerForm" (ngSubmit)="onSubmit()">
            <mat-form-field class="form-field" appearance="outline">
              <mat-label>Usuario</mat-label>
              <input
                matInput
                type="text"
                formControlName="username"
                placeholder="Elige tu nombre de usuario"
                autocomplete="username"
              />
              <mat-icon matSuffix>person</mat-icon>
              <mat-error *ngIf="registerForm.get('username')?.hasError('required')">
                El usuario es obligatorio
              </mat-error>
              <mat-error *ngIf="registerForm.get('username')?.hasError('minlength')">
                El usuario debe tener al menos 3 caracteres
              </mat-error>
            </mat-form-field>

            <mat-form-field class="form-field" appearance="outline">
              <mat-label>Email</mat-label>
              <input
                matInput
                type="email"
                formControlName="email"
                placeholder="tu.email@ejemplo.com"
                autocomplete="email"
              />
              <mat-icon matSuffix>email</mat-icon>
              <mat-error *ngIf="registerForm.get('email')?.hasError('required')">
                El email es obligatorio
              </mat-error>
              <mat-error *ngIf="registerForm.get('email')?.hasError('email')">
                Ingresa un email válido
              </mat-error>
            </mat-form-field>
            <mat-form-field class="form-field" appearance="outline">
  <mat-label>Teléfono</mat-label>
  <input
    matInput
    type="tel"
    formControlName="phone"
    placeholder="Ej: 3001234567"
    autocomplete="tel"
  />
  <mat-icon matSuffix>phone</mat-icon>
  <mat-error *ngIf="registerForm.get('phone')?.hasError('pattern')">
    Ingresa un número válido
  </mat-error>
</mat-form-field>
            

            <mat-form-field class="form-field" appearance="outline">
              <mat-label>Contraseña</mat-label>
              <input
                matInput
                [type]="hidePassword ? 'password' : 'text'"
                formControlName="password"
                placeholder="Crea una contraseña segura"
                autocomplete="new-password"
              />
              <button
                mat-icon-button
                matSuffix
                type="button"
                (click)="hidePassword = !hidePassword"
              >
                <mat-icon>{{hidePassword ? 'visibility_off' : 'visibility'}}</mat-icon>
              </button>
              <mat-error *ngIf="registerForm.get('password')?.hasError('required')">
                La contraseña es obligatoria
              </mat-error>
              <mat-error *ngIf="registerForm.get('password')?.hasError('minlength')">
                La contraseña debe tener al menos 8 caracteres
              </mat-error>
            </mat-form-field>

            <mat-form-field class="form-field" appearance="outline">
              <mat-label>Confirmar Contraseña</mat-label>
              <input
                matInput
                [type]="hideConfirmPassword ? 'password' : 'text'"
                formControlName="confirmPassword"
                placeholder="Confirma tu contraseña"
                autocomplete="new-password"
              />
              <button
                mat-icon-button
                matSuffix
                type="button"
                (click)="hideConfirmPassword = !hideConfirmPassword"
              >
                <mat-icon>{{hideConfirmPassword ? 'visibility_off' : 'visibility'}}</mat-icon>
              </button>
              <mat-error *ngIf="registerForm.get('confirmPassword')?.hasError('required')">
                Confirma tu contraseña
              </mat-error>
              <mat-error *ngIf="registerForm.hasError('passwordMismatch')">
                Las contraseñas no coinciden
              </mat-error>
            </mat-form-field>

            <mat-form-field class="form-field" appearance="outline">
              <mat-label>Tipo de Usuario</mat-label>
              <mat-select formControlName="role">
                <mat-option [value]="'USER'">Cliente</mat-option>
              </mat-select>
              <mat-error *ngIf="registerForm.get('role')?.hasError('required')">
                El tipo de usuario es obligatorio
              </mat-error>
            </mat-form-field>
            <div class="form-actions">
              <button
                mat-raised-button
                color="primary"
                type="submit"
                [disabled]="registerForm.invalid || isLoading"
                class="btn-full-width"
              >
                <mat-spinner diameter="20" *ngIf="isLoading"></mat-spinner>
                <span *ngIf="!isLoading">Crear Cuenta</span>
              </button>
            </div>
          </form>

          <div class="login-link">
            <p>¿Ya tienes una cuenta?</p>
            <a mat-button routerLink="/login" color="accent">
              Iniciar Sesión
            </a>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .register-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 20px;
    }

    .register-card {
      width: 100%;
      max-width: 450px;
      padding: 20px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
      border-radius: 16px;
    }

    .header-content {
      text-align: center;
      width: 100%;
    }

    .logo {
      height: 60px;
      margin-bottom: 20px;
    }

    mat-card-title {
      color: var(--btg-primary);
      font-size: 28px;
      font-weight: 600;
      margin-bottom: 8px;
    }

    mat-card-subtitle {
      color: var(--btg-text-secondary);
      font-size: 16px;
      margin-bottom: 30px;
    }

    .form-field {
      width: 100%;
      margin-bottom: 20px;
    }

    .form-actions {
      margin: 30px 0 20px 0;
    }

    .btn-full-width {
      width: 100%;
      height: 48px;
      font-size: 16px;
      font-weight: 500;
    }

    .login-link {
      text-align: center;
      margin-top: 20px;
      padding-top: 20px;
      border-top: 1px solid #e0e0e0;
    }

    .login-link p {
      margin: 0 0 10px 0;
      color: var(--btg-text-secondary);
    }

    mat-spinner {
      margin-right: 10px;
    }

    @media (max-width: 480px) {
      .register-container {
        padding: 10px;
      }

      .register-card {
        padding: 16px;
      }

      mat-card-title {
        font-size: 24px;
      }
    }
  `]
})
export class RegisterComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private clientService = inject(ClientService);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

  registerForm: FormGroup;
  hidePassword = true;
  hideConfirmPassword = true;
  isLoading = false;
  clients: Client[] = [];

  constructor() {
    this.registerForm = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
  // Use a RegExp literal and place the hyphen safely (escaped) to avoid invalid character class
  phone: ['', [Validators.pattern(/^[0-9+() \-]{7,20}$/)]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required]],
      role: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  ngOnInit(): void {
  // Ya no se redirige automáticamente si está autenticado
  }

  private passwordMatchValidator(form: FormGroup) {
    const password = form.get('password');
    const confirmPassword = form.get('confirmPassword');
    
    if (password && confirmPassword && password.value !== confirmPassword.value) {
      return { passwordMismatch: true };
    }
    return null;
  }

  onSubmit(): void {
    if (this.registerForm.valid) {
      this.isLoading = true;
      const formValue = this.registerForm.value;
      const registerData: RegisterRequest = {
        username: formValue.username,
        email: formValue.email,
        password: formValue.password,
        phone: formValue.phone,
        role: formValue.role as UserRole
        // client_id no es necesario, se genera automáticamente para USER role
      };

      this.authService.register(registerData).subscribe({
        next: (response) => {
          this.isLoading = false;
          this.snackBar.open(
            '¡Cuenta creada exitosamente! Se te ha asignado un balance inicial de $500,000 COP. Ahora puedes iniciar sesión.',
            'Cerrar',
            {
              duration: 7000,
              panelClass: ['success-snackbar']
            }
          );
          this.router.navigate(['/login']);
        },
        error: (error) => {
          this.isLoading = false;
          let errorMessage = 'Error al crear la cuenta. Por favor, intenta nuevamente.';
          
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
}
