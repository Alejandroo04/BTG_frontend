import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { SubscriptionService } from './subscription.service';

describe('SubscriptionService', () => {
  let service: SubscriptionService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [HttpClientTestingModule], providers: [SubscriptionService] });
    service = TestBed.inject(SubscriptionService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should create subscription', (done) => {
    const mock = { success: true } as any;
    service.createSubscription({ client_id: '1', fund_id: 2, amount: 100 } as any).subscribe(res => {
      expect(res).toEqual(mock);
      done();
    });
    const req = httpMock.expectOne('http://localhost:8000/api/clientes/1/suscripciones');
    expect(req.request.method).toBe('POST');
    req.flush(mock);
  });
});
