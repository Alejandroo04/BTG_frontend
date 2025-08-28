import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { of } from 'rxjs';

import { TransactionListComponent } from './transaction-list.component';
import { TransactionService } from '../../../core/services/transaction.service';
import { AuthService } from '../../../core/services/auth.service';
import { ClientService } from '../../../core/services/client.service';
import { MatSnackBar } from '@angular/material/snack-bar';

describe('TransactionListComponent', () => {
  let component: TransactionListComponent;
  let fixture: ComponentFixture<TransactionListComponent>;

  const mockTransactions = [
    {
      id: 't1',
      created_at: new Date().toISOString(),
      transaction_type: 'DEPOSIT',
      description: 'Deposit',
      amount: 5000,
      balance_after: 5000,
      balance_before: 0
    }
  ];

  const transactionService = {
    getClientTransactions: jasmine.createSpy('getClientTransactions').and.returnValue(of({ transactions: mockTransactions, total: 1 }))
  } as any;

  const authService = {
    getClientId: jasmine.createSpy('getClientId').and.returnValue('client1')
  } as any;

  const clientService = {
    getClientBalance: jasmine.createSpy('getClientBalance').and.returnValue(of({ balance: 5000 }))
  } as any;

  const snackBar = {
    open: jasmine.createSpy('open')
  } as any;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TransactionListComponent, NoopAnimationsModule],
      providers: [
        { provide: TransactionService, useValue: transactionService },
        { provide: AuthService, useValue: authService },
        { provide: ClientService, useValue: clientService },
        { provide: MatSnackBar, useValue: snackBar }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(TransactionListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load transactions and balance on init', () => {
    expect(authService.getClientId).toHaveBeenCalled();
    expect(transactionService.getClientTransactions).toHaveBeenCalledWith('client1');
    expect(clientService.getClientBalance).toHaveBeenCalledWith('client1');
    expect(component.transactions.length).toBe(1);
    expect(component.currentBalance).toBe(5000);
    expect(component.isLoading).toBeFalse();
  });

  it('applyFilters should filter by type', () => {
    component.filterForm.setValue({ type: ['DEPOSIT'], startDate: null, endDate: null });
    component.applyFilters();
    expect(component.dataSource.data.length).toBe(1);
  });

  it('clearFilters resets filters', () => {
    component.clearFilters();
    expect(component.filterForm.value.type.length).toBe(0);
  });
});
