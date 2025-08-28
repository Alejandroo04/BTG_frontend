import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { 
  Fund,
  CreateFundRequest,
  ApiResponse,
  PaginationParams
} from '../models';

@Injectable({
  providedIn: 'root'
})
export class FundService {
  private readonly API_URL = 'http://localhost:8000/api';

  constructor(private http: HttpClient) {}

  getAllFunds(params?: PaginationParams): Observable<Fund[]> {
    let httpParams = new HttpParams();
    
    if (params?.page) {
      httpParams = httpParams.set('page', params.page.toString());
    }
    
    if (params?.limit) {
      httpParams = httpParams.set('limit', params.limit.toString());
    }

    return this.http.get<Fund[]>(`${this.API_URL}/fondos/`, { params: httpParams });
  }

  getFund(fundId: number): Observable<Fund> {
    return this.http.get<Fund>(`${this.API_URL}/fondos/${fundId}`);
  }

  createFund(fundData: CreateFundRequest): Observable<ApiResponse<Fund>> {
    return this.http.post<ApiResponse<Fund>>(`${this.API_URL}/fondos/`, fundData);
  }

  updateFund(fundId: number, fundData: Partial<Fund>): Observable<ApiResponse<Fund>> {
    return this.http.put<ApiResponse<Fund>>(`${this.API_URL}/fondos/${fundId}`, fundData);
  }

  deactivateFund(fundId: number): Observable<ApiResponse> {
    return this.http.put<ApiResponse>(`${this.API_URL}/fondos/${fundId}/deactivate`, {});
  }
}
