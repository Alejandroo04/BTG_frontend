import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { 
  Subscription,
  SubscriptionWithDetails,
  SubscribeRequest,
  SubscriptionRequest,
  CancelSubscriptionRequest,
  ApiResponse,
  PaginationParams
} from '../models';

@Injectable({
  providedIn: 'root'
})
export class SubscriptionService {
  private readonly API_URL = 'http://localhost:8000/api';

  constructor(private http: HttpClient) {}

  subscribeToFund(clientId: string, subscriptionData: SubscribeRequest): Observable<ApiResponse<Subscription>> {
    return this.http.post<ApiResponse<Subscription>>(
      `${this.API_URL}/clientes/${clientId}/suscripciones`, 
      subscriptionData
    );
  }

  createSubscription(subscriptionData: SubscriptionRequest): Observable<ApiResponse<Subscription>> {
    return this.http.post<ApiResponse<Subscription>>(
      `${this.API_URL}/clientes/${subscriptionData.client_id}/suscripciones`, 
      { fund_id: subscriptionData.fund_id, amount: subscriptionData.amount }
    );
  }

  cancelSubscription(clientId: string, subscriptionId: string, cancellationData?: CancelSubscriptionRequest): Observable<ApiResponse> {
    const data = cancellationData || { cancellation_reason: 'User requested cancellation' };
    return this.http.post<ApiResponse>(
      `${this.API_URL}/clientes/${clientId}/suscripciones/${subscriptionId}/cancelar`,
      data
    );
  }

  getClientSubscriptions(clientId: string, params?: PaginationParams): Observable<SubscriptionWithDetails[]> {
    let httpParams = new HttpParams();
    
    if (params?.page) {
      httpParams = httpParams.set('page', params.page.toString());
    }
    
    if (params?.limit) {
      httpParams = httpParams.set('limit', params.limit.toString());
    }

    return this.http.get<SubscriptionWithDetails[]>(
      `${this.API_URL}/clientes/${clientId}/suscripciones`, 
      { params: httpParams }
    );
  }

  getSubscription(subscriptionId: string): Observable<SubscriptionWithDetails> {
    return this.http.get<SubscriptionWithDetails>(
      `${this.API_URL}/v1/subscriptions/${subscriptionId}`
    );
  }

  getAllSubscriptions(params?: PaginationParams): Observable<SubscriptionWithDetails[]> {
    let httpParams = new HttpParams();
    
    if (params?.page) {
      httpParams = httpParams.set('page', params.page.toString());
    }
    
    if (params?.limit) {
      httpParams = httpParams.set('limit', params.limit.toString());
    }

    return this.http.get<SubscriptionWithDetails[]>(
      `${this.API_URL}/v1/subscriptions/`, 
      { params: httpParams }
    );
  }
}
