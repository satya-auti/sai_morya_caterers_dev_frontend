import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';

export interface DashboardSummaryDto {
  role: string;
  metrics: Record<string, number>;
  monthlyChart: { month: string; bookingsCount: number; revenue: number }[];
}

export interface AssignmentDto {
  id: string;
  orderId: string;
  orderNumber: string;
  functionName: string;
  employeeId: string;
  employeeName: string;
  roleForEvent: string;
  workDate: string;
  assignedLocation: string;
  dailyRate: number;
  totalEstimatedPayment: number;
  assignmentStatus: number;
  attendanceStatus: number;
  hasOverlapWarning: boolean;
}

export interface EmployeeOptionDto {
  employeeProfileId: string;
  userId: string;
  employeeCode: string;
  fullName: string;
  skillCategory: number;
  defaultDailyRate: number;
  defaultOvertimeRate: number;
}

export interface OrderPaymentSummaryDto {
  orderId: string;
  orderNumber: string;
  totalAmount: number;
  totalConfirmedPaid: number;
  totalRefunded: number;
  remainingBalance: number;
  completionPercentage: number;
  paymentStatus: number;
  payments: {
    id: string;
    paymentReferenceNumber: string;
    paymentDateUtc: string;
    paymentType: number;
    amount: number;
    paymentMethod: number;
    transactionStatus: number;
    remarks?: string;
  }[];
}

export interface EmployeePaymentDto {
  id: string;
  paymentReferenceNumber: string;
  recipientName: string;
  salaryPeriod?: string;
  paymentDateUtc: string;
  netPayableAmount: number;
  paidAmount: number;
  pendingAmount: number;
  transactionStatus: number;
}

export interface SupplierDto {
  id: string;
  name: string;
  companyName?: string;
  mobile: string;
  gstNumber?: string;
  suppliedCategories?: string;
  isActive: boolean;
}

export interface InventoryTransactionDto {
  id: string;
  ingredientName: string;
  transactionType: number;
  quantity: number;
  unit: number;
  unitCost: number;
  transactionAtUtc: string;
  remarks?: string;
}

export interface BusinessReportDto {
  fromDate: string;
  toDate: string;
  totalOrders: number;
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
  rows: {
    orderNumber: string;
    functionName: string;
    customerName: string;
    functionDate: string;
    revenue: number;
    actualExpenses: number;
    profit: number;
  }[];
}

export interface NotificationDto {
  id: string;
  type: number;
  title: string;
  message: string;
  referenceId?: string;
  isRead: boolean;
  createdAtUtc: string;
}

export interface OrderProfitSummaryDto {
  orderId: string;
  orderNumber: string;
  totalRevenue: number;
  totalEstimatedExpenses: number;
  totalActualExpenses: number;
  estimatedProfit: number;
  actualProfit: number;
  profitPercentage: number;
  expenses: {
    id: string;
    category: number;
    description: string;
    expenseDate: string;
    estimatedAmount: number;
    actualAmount: number;
    paymentMethod: number;
    paidBy?: string;
    remarks?: string;
  }[];
}

@Injectable({ providedIn: 'root' })
export class OperationsService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  getDashboard(): Observable<ApiResponse<DashboardSummaryDto>> {
    return this.http.get<ApiResponse<DashboardSummaryDto>>(`${this.apiUrl}/dashboard`);
  }

  getEmployees(): Observable<ApiResponse<EmployeeOptionDto[]>> {
    return this.http.get<ApiResponse<EmployeeOptionDto[]>>(`${this.apiUrl}/workforce/employees`);
  }

  getAssignments(orderId?: string): Observable<ApiResponse<AssignmentDto[]>> {
    let params = new HttpParams();
    if (orderId) params = params.set('orderId', orderId);
    return this.http.get<ApiResponse<AssignmentDto[]>>(`${this.apiUrl}/workforce/assignments`, { params });
  }

  assignEmployee(payload: unknown): Observable<ApiResponse<AssignmentDto>> {
    return this.http.post<ApiResponse<AssignmentDto>>(`${this.apiUrl}/workforce/assignments`, payload);
  }

  getOrderPayments(orderId: string): Observable<ApiResponse<OrderPaymentSummaryDto>> {
    return this.http.get<ApiResponse<OrderPaymentSummaryDto>>(`${this.apiUrl}/payments/customer/order/${orderId}`);
  }

  recordCustomerPayment(payload: unknown): Observable<ApiResponse<unknown>> {
    return this.http.post<ApiResponse<unknown>>(`${this.apiUrl}/payments/customer`, payload);
  }

  reverseCustomerPayment(paymentId: string, reason: string): Observable<ApiResponse<unknown>> {
    return this.http.post<ApiResponse<unknown>>(`${this.apiUrl}/payments/customer/${paymentId}/reverse`, {}, {
      params: new HttpParams().set('reason', reason)
    });
  }

  getEmployeePayments(): Observable<ApiResponse<EmployeePaymentDto[]>> {
    return this.http.get<ApiResponse<EmployeePaymentDto[]>>(`${this.apiUrl}/payments/employee`);
  }

  recordEmployeePayment(payload: unknown): Observable<ApiResponse<unknown>> {
    return this.http.post<ApiResponse<unknown>>(`${this.apiUrl}/payments/employee`, payload);
  }

  downloadCustomerReceiptPdf(paymentId: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/payments/customer/${paymentId}/pdf`, { responseType: 'blob' });
  }

  downloadEmployeeReceiptPdf(paymentId: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/payments/employee/${paymentId}/pdf`, { responseType: 'blob' });
  }

  getSuppliers(): Observable<ApiResponse<SupplierDto[]>> {
    return this.http.get<ApiResponse<SupplierDto[]>>(`${this.apiUrl}/operations/suppliers`);
  }

  createSupplier(payload: unknown): Observable<ApiResponse<SupplierDto>> {
    return this.http.post<ApiResponse<SupplierDto>>(`${this.apiUrl}/operations/suppliers`, payload);
  }

  getInventory(): Observable<ApiResponse<InventoryTransactionDto[]>> {
    return this.http.get<ApiResponse<InventoryTransactionDto[]>>(`${this.apiUrl}/operations/inventory`);
  }

  recordInventory(payload: unknown): Observable<ApiResponse<InventoryTransactionDto>> {
    return this.http.post<ApiResponse<InventoryTransactionDto>>(`${this.apiUrl}/operations/inventory`, payload);
  }

  getBusinessReport(fromDate?: string, toDate?: string): Observable<ApiResponse<BusinessReportDto>> {
    let params = new HttpParams();
    if (fromDate) params = params.set('fromDate', fromDate);
    if (toDate) params = params.set('toDate', toDate);
    return this.http.get<ApiResponse<BusinessReportDto>>(`${this.apiUrl}/reports/business`, { params });
  }

  downloadBusinessReportExcel(fromDate?: string, toDate?: string): Observable<Blob> {
    let params = new HttpParams();
    if (fromDate) params = params.set('fromDate', fromDate);
    if (toDate) params = params.set('toDate', toDate);
    return this.http.get(`${this.apiUrl}/reports/business/excel`, { params, responseType: 'blob' });
  }

  downloadBusinessReportPdf(fromDate?: string, toDate?: string): Observable<Blob> {
    let params = new HttpParams();
    if (fromDate) params = params.set('fromDate', fromDate);
    if (toDate) params = params.set('toDate', toDate);
    return this.http.get(`${this.apiUrl}/reports/business/pdf`, { params, responseType: 'blob' });
  }

  getSettings(): Observable<ApiResponse<{ key: string; value: string; description?: string }[]>> {
    return this.http.get<ApiResponse<{ key: string; value: string; description?: string }[]>>(`${this.apiUrl}/operations/settings`);
  }

  saveSettings(settings: { key: string; value: string; description?: string }[]): Observable<ApiResponse<unknown>> {
    return this.http.put<ApiResponse<unknown>>(`${this.apiUrl}/operations/settings`, { settings });
  }

  getNotifications(): Observable<ApiResponse<NotificationDto[]>> {
    return this.http.get<ApiResponse<NotificationDto[]>>(`${this.apiUrl}/operations/notifications`);
  }

  markNotificationRead(id: string): Observable<ApiResponse<unknown>> {
    return this.http.patch<ApiResponse<unknown>>(`${this.apiUrl}/operations/notifications/${id}/read`, {});
  }

  getOrderProfit(orderId: string): Observable<ApiResponse<OrderProfitSummaryDto>> {
    return this.http.get<ApiResponse<OrderProfitSummaryDto>>(`${this.apiUrl}/operations/expenses/order/${orderId}`);
  }

  addOrderExpense(payload: unknown): Observable<ApiResponse<unknown>> {
    return this.http.post<ApiResponse<unknown>>(`${this.apiUrl}/operations/expenses`, payload);
  }

  submitFeedback(payload: {
    orderId: string;
    rating: number;
    foodQualityRating: number;
    serviceRating: number;
    comments?: string;
  }): Observable<ApiResponse<unknown>> {
    return this.http.post<ApiResponse<unknown>>(`${this.apiUrl}/operations/feedback`, payload);
  }
}
