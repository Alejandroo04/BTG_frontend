import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { of } from 'rxjs';

import { FundListComponent } from './fund-list.component';
import { FundService } from '../../../core/services/fund.service';
import { AuthService } from '../../../core/services/auth.service';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';

describe('FundListComponent', () => {
  let component: FundListComponent;
  let fixture: ComponentFixture<FundListComponent>;

  const mockFunds = [
    {
      fund_id: 'f1',
      name: 'Fund 1',
      category: 'FPV',
      minimum_amount: 1000,
      is_active: true,
      created_at: new Date().toISOString()
    }
  ];

  const fundService = {
    getAllFunds: jasmine.createSpy('getAllFunds').and.returnValue(of(mockFunds))
  } as any;

  const authService = {
    isUser: jasmine.createSpy('isUser').and.returnValue(true)
  } as any;

  const dialog = {
    open: jasmine.createSpy('open').and.returnValue({ afterClosed: () => of(true) })
  } as any;

  const snackBar = {
    open: jasmine.createSpy('open')
  } as any;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FundListComponent, NoopAnimationsModule],
      providers: [
        { provide: FundService, useValue: fundService },
        { provide: AuthService, useValue: authService },
        { provide: MatDialog, useValue: dialog },
        { provide: MatSnackBar, useValue: snackBar }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(FundListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load funds on init', () => {
    expect(fundService.getAllFunds).toHaveBeenCalled();
    expect(component.funds.length).toBe(1);
    expect(component.isLoading).toBeFalse();
  });

  it('should set canInvest based on authService', () => {
    expect(authService.isUser).toHaveBeenCalled();
    expect(component.canInvest).toBeTrue();
  });

  it('openSubscribeDialog opens dialog', () => {
    component.openSubscribeDialog(mockFunds[0] as any);
    expect(dialog.open).toHaveBeenCalled();
  });
});
