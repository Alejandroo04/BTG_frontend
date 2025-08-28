import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { 
  TransactionHistory,
  TransactionWithDetails,
  PaginationParams
} from '../models';

@Injectable({
  providedIn: 'root'
})
export class TransactionService {
  private readonly API_URL = 'http://localhost:8000/api';

  constructor(private http: HttpClient) {}

  getClientTransactions(
    clientId: string, 
    params?: PaginationParams & { type?: string }
  ): Observable<TransactionHistory> {
    let httpParams = new HttpParams();
    
    if (params?.page) {
      httpParams = httpParams.set('page', params.page.toString());
    }
    
    if (params?.limit) {
      httpParams = httpParams.set('limit', params.limit.toString());
    }

    if (params?.type) {
      httpParams = httpParams.set('type', params.type);
    }

    return this.http.get<TransactionHistory>(
      `${this.API_URL}/clientes/${clientId}/transacciones`, 
      { params: httpParams }
    );
  }

  getTransactionDetails(clientId: string, transactionId: string): Observable<TransactionWithDetails> {
    return this.http.get<TransactionWithDetails>(
      `${this.API_URL}/clientes/${clientId}/transacciones/${transactionId}`
    );
  }

  getAllTransactions(params?: PaginationParams): Observable<TransactionHistory> {
    let httpParams = new HttpParams();
    
    if (params?.page) {
      httpParams = httpParams.set('page', params.page.toString());
    }
    
    if (params?.limit) {
      httpParams = httpParams.set('limit', params.limit.toString());
    }

    return this.http.get<TransactionHistory>(
      `${this.API_URL}/v1/transactions/`, 
      { params: httpParams }
    );
  }
}
