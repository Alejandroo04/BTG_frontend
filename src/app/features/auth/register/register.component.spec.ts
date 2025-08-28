import { TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { RegisterComponent } from './register.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

describe('RegisterComponent (standalone)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegisterComponent, ReactiveFormsModule, MatSnackBarModule, HttpClientTestingModule, RouterTestingModule, NoopAnimationsModule]
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(RegisterComponent);
    const comp = fixture.componentInstance;
    expect(comp).toBeTruthy();
  });

  it('form invalid when empty', () => {
    const fixture = TestBed.createComponent(RegisterComponent);
    const comp = fixture.componentInstance;
    fixture.detectChanges();
    expect(comp.registerForm.valid).toBeFalse();
  });

  it('passwords mismatch validator', () => {
    const fixture = TestBed.createComponent(RegisterComponent);
    const comp = fixture.componentInstance;
    comp.registerForm.setValue({
      username: 'u',
      email: 'a@b.com',
      phone: '',
      password: 'password1',
      confirmPassword: 'password2',
      role: 'USER'
    });
    fixture.detectChanges();
    expect(comp.registerForm.hasError('passwordMismatch')).toBeTrue();
  });
});
