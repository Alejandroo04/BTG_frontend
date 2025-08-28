import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, Router, RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { AuthService } from './core/services/auth.service';
import { User } from './core/models';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatSidenavModule,
    MatListModule,
    MatProgressSpinnerModule
  ],
  template: `
    <ng-container *ngIf="isLoading; else appContent">
      <div class="loading-container">
        <mat-spinner></mat-spinner>
      </div>
    </ng-container>

    <ng-template #appContent>
      <!-- If we're on an auth route (login/register) render the simple auth layout -->
      <ng-container *ngIf="isAuthRoute(); else mainApp">
        <div class="auth-layout">
          <router-outlet></router-outlet>
        </div>
      </ng-container>

      <!-- Main application layout -->
      <ng-template #mainApp>
        <div class="auth-or-main">
          <ng-container *ngIf="isAuthenticated; else guestView">
            <div class="app-layout">
              <mat-toolbar color="primary">
                <button mat-icon-button (click)="toggleSidenav()" *ngIf="isAuthenticated">
                  <mat-icon>menu</mat-icon>
                </button>
                <span class="app-title">BTG Pactual</span>
                <span class="nav-spacer"></span>
                <button mat-button [matMenuTriggerFor]="userMenu" *ngIf="currentUser">
                  <mat-icon>account_circle</mat-icon>
                  {{ currentUser.username }}
                  <mat-icon>arrow_drop_down</mat-icon>
                </button>
                <mat-menu #userMenu="matMenu">
                  <button mat-menu-item (click)="viewProfile()">
                    <mat-icon>person</mat-icon>
                    <span>Mi Perfil</span>
                  </button>
                  <button mat-menu-item (click)="logout()">
                    <mat-icon>logout</mat-icon>
                    <span>Cerrar Sesión</span>
                  </button>
                </mat-menu>
              </mat-toolbar>

              <mat-sidenav-container class="sidenav-container">
                <mat-sidenav #sidenav mode="side" opened="true" class="sidenav">
                  <mat-nav-list>
                    <a mat-list-item routerLink="/dashboard" routerLinkActive="active">
                      <mat-icon matListItemIcon>dashboard</mat-icon>
                      <span matListItemTitle>Dashboard</span>
                    </a>
                    <a mat-list-item routerLink="/funds" routerLinkActive="active">
                      <mat-icon matListItemIcon>account_balance</mat-icon>
                      <span matListItemTitle>Fondos</span>
                    </a>
                    <a mat-list-item routerLink="/subscriptions" routerLinkActive="active">
                      <mat-icon matListItemIcon>subscriptions</mat-icon>
                      <span matListItemTitle>Suscripciones</span>
                    </a>
                    <a mat-list-item routerLink="/transactions" routerLinkActive="active">
                      <mat-icon matListItemIcon>history</mat-icon>
                      <span matListItemTitle>Transacciones</span>
                    </a>
                  </mat-nav-list>
                </mat-sidenav>

                <mat-sidenav-content class="main-content">
                  <router-outlet></router-outlet>
                </mat-sidenav-content>
              </mat-sidenav-container>
            </div>
          </ng-container>

          <ng-template #guestView>
            <div class="auth-layout">
              <router-outlet></router-outlet>
            </div>
          </ng-template>
        </div>
      </ng-template>
    </ng-template>
  `,
  styles: [`
    .app-container {
      height: 100vh;
      display: flex;
      flex-direction: column;
    }

    .app-layout {
      height: 100vh;
      display: flex;
      flex-direction: column;
    }

    .app-title {
      font-weight: 500;
      font-size: 20px;
    }

    .sidenav-container {
      flex: 1;
      height: calc(100vh - 64px);
    }

    .sidenav {
      width: 250px;
      background-color: #f8f9fa;
    }

    .main-content {
      padding: 20px;
      background-color: #f5f5f5;
      min-height: 100%;
    }

    .auth-layout {
      height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    .loading-container {
      height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .nav-spacer {
      flex: 1 1 auto;
    }

    mat-nav-list a.active {
      background-color: rgba(63, 81, 181, 0.1);
      color: #3f51b5;
    }

    mat-nav-list a.active mat-icon {
      color: #3f51b5;
    }

    @media (max-width: 768px) {
      .sidenav {
        width: 200px;
      }
      
      .main-content {
        padding: 10px;
      }
    }
  `]
})
export class AppComponent implements OnInit {

  isAuthRoute(): boolean {
    const url = this.router.url;
    return url.startsWith('/login') || url.startsWith('/register');
  }
  private authService = inject(AuthService);
  private router = inject(Router);
  
  title = 'BTG Pactual - Plataforma de Inversión';
  isAuthenticated = false;
  currentUser: User | null = null;
  isAdmin = false;
  isLoading = true;
  sidenavOpened = true;

  ngOnInit(): void {
    this.authService.isAuthenticated$.subscribe(isAuth => {
      this.isAuthenticated = isAuth;
      this.isLoading = false;
    });

    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      this.isAdmin = user?.role === 'ADMIN' || false;
    });

    // Initialize authentication state
    if (this.authService.isAuthenticated()) {
      this.authService.getUserProfile().subscribe({
        error: () => {
          this.authService.clearAuth();
          this.router.navigate(['/login']);
        }
      });
    } else {
      this.isLoading = false;
    }
  }

  toggleSidenav(): void {
    this.sidenavOpened = !this.sidenavOpened;
  }

  viewProfile(): void {
    // TODO: Implement profile view
    console.log('View profile');
  }

  logout(): void {
    this.authService.logout().subscribe({
      next: () => {
        this.router.navigate(['/login']);
      },
      error: () => {
        // Even if logout fails on server, clear local auth
        this.authService.clearAuth();
        this.router.navigate(['/login']);
      }
    });
  }
}
