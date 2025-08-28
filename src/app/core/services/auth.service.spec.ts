import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AuthService]
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should call login endpoint and store token on success', (done) => {
    const mockResponse = { access_token: 'abc' } as any;
    service.login({ username: 'u', password: 'p' } as any).subscribe(() => {
      expect(service.getToken()).toBe('abc');
      done();
    });
  const req = httpMock.expectOne('http://localhost:8000/api/auth/login');
  expect(req.request.method).toBe('POST');
  req.flush(mockResponse);

  // AuthService.login triggers getUserProfile(), expect that request and respond
  const meReq = httpMock.expectOne('http://localhost:8000/api/auth/me');
  expect(meReq.request.method).toBe('GET');
  meReq.flush({ id: 1, username: 'u' });
  });

  it('should call register endpoint', (done) => {
    service.register({ username: 'u' } as any).subscribe(() => done());
    const req = httpMock.expectOne('http://localhost:8000/api/auth/register');
    expect(req.request.method).toBe('POST');
    req.flush({});
  });
});
