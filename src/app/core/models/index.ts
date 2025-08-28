// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
}

// Authentication Types
export interface LoginRequest {
  username: string;
  password: string;
}


export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  phone?: string;
  role: UserRole;
  client_id?: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  user_id: string;
  role: UserRole;
}


export interface User {
  user_id: string;
  username: string;
  email: string;
  phone?: string;
  role: UserRole;
  client_id?: string;
  is_active: boolean;
  created_at: string;
  last_login?: string;
}

export enum UserRole {
  USER = 'USER',
  ADMIN = 'ADMIN'
}

// Client Types
export interface Client {
  client_id: string;
  name: string;
  email: string;
  phone: string;
  balance: number;
  notification_preference: NotificationPreference;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ClientBalance {
  client_id: string;
  balance: number;
  currency: string;
}

export interface CreateClientRequest {
  name: string;
  email: string;
  phone: string;
  notification_preference: NotificationPreference;
}

export enum NotificationPreference {
  EMAIL = 'email',
  SMS = 'sms',
  BOTH = 'both'
}

// Fund Types
export interface Fund {
  fund_id: number;
  name: string;
  minimum_amount: number;
  category: FundCategory;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateFundRequest {
  name: string;
  minimum_amount: number;
  category: FundCategory;
}

export enum FundCategory {
  FPV = 'FPV',
  FIC = 'FIC'
}

// Subscription Types
export interface Subscription {
  subscription_id: string;
  client_id: string;
  fund_id: number;
  amount: number;
  status: SubscriptionStatus;
  created_at: string;
  cancelled_at?: string;
  cancellation_reason?: string;
}

export interface SubscriptionWithDetails {
  subscription_id: string;
  client_id: string;
  fund_id: number;
  fund_name: string;
  amount: number;
  status: SubscriptionStatus;
  created_at: string;
  cancelled_at?: string;
  cancellation_reason?: string;
}

export interface SubscribeRequest {
  fund_id: number;
  amount: number;
}

export interface SubscriptionRequest {
  client_id: string;
  fund_id: number;
  amount: number;
}

export interface CancelSubscriptionRequest {
  subscription_id: string;
  reason?: string;
  comments?: string;
}

export enum SubscriptionStatus {
  ACTIVE = 'active',
  CANCELLED = 'cancelled'
}

// Transaction Types
export interface Transaction {
  transaction_id: string;
  client_id: string;
  type: TransactionType;
  amount: number;
  balance_before: number;
  balance_after: number;
  fund_id?: number;
  subscription_id?: string;
  description: string;
  created_at: string;
}

export interface TransactionWithDetails {
  transaction_id: string;
  client_id: string;
  type?: TransactionType; // legacy/compatibilidad
  transaction_type: TransactionType; // para compatibilidad con backend
  amount: number;
  balance_before: number;
  balance_after: number;
  fund_id?: number;
  fund_name?: string;
  subscription_id?: string;
  description: string;
  created_at: string;
}

export interface TransactionHistory {
  transactions: TransactionWithDetails[];
  total: number;
  page: number;
  limit: number;
  has_next: boolean;
  has_prev: boolean;
}

export enum TransactionType {
  SUBSCRIPTION = 'subscription',
  CANCELLATION = 'cancellation',
  DEPOSIT = 'deposit',
  WITHDRAWAL = 'withdrawal'
}

// Dashboard Types
export interface DashboardStats {
  total_balance: number;
  active_subscriptions: number;
  total_investments: number;
  recent_transactions: TransactionWithDetails[];
}

// Pagination Types
export interface PaginationParams {
  page?: number;
  limit?: number;
}

// Error Types
export interface ErrorResponse {
  detail: string;
  status_code: number;
}
