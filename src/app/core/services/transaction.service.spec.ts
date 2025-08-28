import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TransactionService } from './transaction.service';

describe('TransactionService', () => {
  let service: TransactionService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [HttpClientTestingModule], providers: [TransactionService] });
    service = TestBed.inject(TransactionService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should fetch client transactions', (done) => {
    const mock = { transactions: [] } as any;
    service.getClientTransactions('1').subscribe(res => {
      expect(res).toEqual(mock);
      done();
    });
    const req = httpMock.expectOne('http://localhost:8000/api/clientes/1/transacciones');
    expect(req.request.method).toBe('GET');
    req.flush(mock);
  });
});
