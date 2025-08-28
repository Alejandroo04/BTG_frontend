import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { SubscriptionListComponent } from './subscription-list/subscription-list.component';

@Component({
  selector: 'app-subscriptions',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    SubscriptionListComponent
  ],
  template: `
    <div class="subscriptions-container">
      <app-subscription-list></app-subscription-list>
    </div>
  `,
  styles: [`
    .subscriptions-container {
      min-height: 100vh;
      background-color: #f8fafc;
      padding-top: 20px;
    }
  `]
})
export class SubscriptionsComponent {}
