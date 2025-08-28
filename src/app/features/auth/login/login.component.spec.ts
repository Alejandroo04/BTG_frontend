import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { LoginComponent } from './login.component';
import { AuthService } from '../../../core/services/auth.service';
import { of } from 'rxjs';
import { RouterTestingModule } from '@angular/router/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { ActivatedRoute } from '@angular/router';

class MockAuthService {
  login() { return of({}); }
  getCurrentUser() { return null; }
}

describe('LoginComponent (standalone)', () => {
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginComponent, ReactiveFormsModule, MatSnackBarModule, RouterTestingModule, NoopAnimationsModule],
      providers: [
        { provide: AuthService, useClass: MockAuthService }
      ]
    }).compileComponents();

    router = TestBed.inject(Router);
    spyOn(router, 'navigate');
  });

  it('should create the component', () => {
    const fixture = TestBed.createComponent(LoginComponent);
    const comp = fixture.componentInstance;
    expect(comp).toBeTruthy();
  });

  it('form invalid when empty', () => {
    const fixture = TestBed.createComponent(LoginComponent);
    const comp = fixture.componentInstance;
    fixture.detectChanges();

    expect(comp.loginForm.valid).toBeFalse();
  });

  it('should navigate to dashboard after successful login (non-admin)', (done) => {
    const fixture = TestBed.createComponent(LoginComponent);
    const comp = fixture.componentInstance;
    comp.loginForm.setValue({ username: 'test', password: '123456' });

    fixture.detectChanges();

    comp.onSubmit();

    setTimeout(() => {
      expect((router.navigate as jasmine.Spy)).toHaveBeenCalled();
      done();
    }, 10);
  });
});
