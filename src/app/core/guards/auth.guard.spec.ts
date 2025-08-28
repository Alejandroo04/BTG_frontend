import { TestBed } from '@angular/core/testing';
import { authGuard } from './auth.guard';
import { RouterTestingModule } from '@angular/router/testing';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';

class MockAuthService {
  private authenticated = false;
  isAuthenticated() { return this.authenticated; }
  setAuthenticated(val: boolean) { this.authenticated = val; }
}

describe('authGuard', () => {
  let mockAuth: MockAuthService;
  let router: Router;

  beforeEach(() => {
    mockAuth = new MockAuthService();

    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        { provide: AuthService, useValue: mockAuth }
      ]
    });

    router = TestBed.inject(Router);
    spyOn(router, 'navigate');
  });

  it('should allow navigation when authenticated', () => {
  mockAuth.setAuthenticated(true);
  const result = TestBed.runInInjectionContext(() => authGuard(null as any, { url: '/dashboard' } as any));
  expect(result).toBeTrue();
  });

  it('should redirect to login when not authenticated', () => {
  mockAuth.setAuthenticated(false);
  const result = TestBed.runInInjectionContext(() => authGuard(null as any, { url: '/dashboard' } as any));
  expect(result).toBeFalse();
  expect(router.navigate).toHaveBeenCalledWith(['/login'], { queryParams: { returnUrl: '/dashboard' } });
  });
});
