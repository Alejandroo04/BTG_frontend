import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { 
  Client,
  CreateClientRequest,
  ClientBalance,
  ApiResponse,
  PaginationParams
} from '../models';

@Injectable({
  providedIn: 'root'
})
export class ClientService {
  private readonly API_URL = 'http://localhost:8000/api';

  constructor(private http: HttpClient) {}

  createClient(clientData: CreateClientRequest): Observable<ApiResponse<Client>> {
    return this.http.post<ApiResponse<Client>>(`${this.API_URL}/clientes/`, clientData);
  }

  getClient(clientId: string): Observable<Client> {
    return this.http.get<Client>(`${this.API_URL}/clientes/${clientId}`);
  }

  getClientBalance(clientId: string): Observable<ClientBalance> {
    return this.http.get<ClientBalance>(`${this.API_URL}/clientes/${clientId}/saldo`);
  }

  updateClient(clientId: string, clientData: Partial<Client>): Observable<ApiResponse<Client>> {
    return this.http.put<ApiResponse<Client>>(`${this.API_URL}/clientes/${clientId}`, clientData);
  }

  getAllClients(params?: PaginationParams): Observable<Client[]> {
    let httpParams = new HttpParams();
    
    if (params?.page) {
      httpParams = httpParams.set('page', params.page.toString());
    }
    
    if (params?.limit) {
      httpParams = httpParams.set('limit', params.limit.toString());
    }

    return this.http.get<Client[]>(`${this.API_URL}/clientes/`, { params: httpParams });
  }

  deactivateClient(clientId: string): Observable<ApiResponse> {
    return this.http.put<ApiResponse>(`${this.API_URL}/clientes/${clientId}/deactivate`, {});
  }
}
