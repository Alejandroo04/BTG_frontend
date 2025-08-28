import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { FundService } from './fund.service';

describe('FundService', () => {
  let service: FundService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [HttpClientTestingModule], providers: [FundService] });
    service = TestBed.inject(FundService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should fetch all funds', (done) => {
    const mock = [{ id: 1, name: 'Fund A' }];
    service.getAllFunds().subscribe(res => {
      expect(res).toEqual(mock as any);
      done();
    });
    const req = httpMock.expectOne('http://localhost:8000/api/fondos/');
    expect(req.request.method).toBe('GET');
    req.flush(mock);
  });
});
