import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ClientService } from './client.service';

describe('ClientService', () => {
  let service: ClientService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [HttpClientTestingModule], providers: [ClientService] });
    service = TestBed.inject(ClientService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should fetch client balance', (done) => {
    const mock = { balance: 1000 } as any;
    service.getClientBalance('123').subscribe(res => {
      expect(res).toEqual(mock);
      done();
    });
    const req = httpMock.expectOne('http://localhost:8000/api/clientes/123/saldo');
    expect(req.request.method).toBe('GET');
    req.flush(mock);
  });
});
