import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, PagedResult } from '../models/api-response.model';

export interface QuotationListItemDto {
  id: string;
  quotationNumber: string;
  version: number;
  customerName: string;
  customerMobile: string;
  inquiryNumber?: string;
  quotationDate: string;
  validUntilDate: string;
  finalAmount: number;
  requiredAdvanceAmount: number;
  status: number;
}

export interface QuotationDetailDto {
  id: string;
  quotationNumber: string;
  version: number;
  customerId: string;
  customerCode: string;
  customerName: string;
  customerEmail: string;
  customerMobile: string;
  inquiryId?: string;
  inquiryNumber?: string;
  functionName?: string;
  quotationDate: string;
  validUntilDate: string;
  subtotal: number;
  additionalFoodCharges: number;
  staffCharges: number;
  transportationCharges: number;
  equipmentCharges: number;
  otherCharges: number;
  discountAmount: number;
  taxAmount: number;
  finalAmount: number;
  requiredAdvanceAmount: number;
  termsAndConditions?: string;
  notes?: string;
  customerFeedbackNotes?: string;
  status: number;
  items: {
    id: string;
    mealDate?: string;
    mealType?: number;
    description: string;
    guestCount: number;
    ratePerPerson: number;
    lineTotal: number;
  }[];
}

export interface OrderListItemDto {
  id: string;
  orderNumber: string;
  customerName: string;
  customerMobile: string;
  functionName: string;
  functionTypeName: string;
  functionStartDate: string;
  functionEndDate: string;
  villageOrCity: string;
  expectedTotalGuests: number;
  totalAmount: number;
  orderStatus: number;
  paymentStatus: number;
}

export interface OrderDetailDto {
  id: string;
  orderNumber: string;
  customerId: string;
  customerCode: string;
  customerName: string;
  customerMobile: string;
  customerEmail: string;
  functionName: string;
  functionTypeName: string;
  functionStartDate: string;
  functionEndDate: string;
  venueName: string;
  venueAddress: string;
  villageOrCity: string;
  district: string;
  pinCode: string;
  googleMapsLink?: string;
  contactPersonName: string;
  contactMobile: string;
  expectedTotalGuests: number;
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  requiredAdvanceAmount: number;
  orderStatus: number;
  paymentStatus: number;
  specialRequirements?: string;
  operationalNotes?: string;
  cancellationReason?: string;
  mealSchedules: {
    id: string;
    mealDate: string;
    mealType: number;
    expectedGuests: number;
    menuPackageName?: string;
    ratePerPerson: number;
    selectedFoodItemNames: string[];
  }[];
  additionalServices: string[];
  statusHistory: {
    previousStatus?: number;
    newStatus: number;
    remarks?: string;
    changedAtUtc: string;
  }[];
}

export const QUOTATION_STATUS_LABELS: Record<number, string> = {
  1: 'Draft',
  2: 'Sent',
  3: 'Under Discussion',
  4: 'Accepted',
  5: 'Rejected',
  6: 'Expired',
  7: 'Revised'
};

export const ORDER_STATUS_LABELS: Record<number, string> = {
  1: 'New Inquiry',
  2: 'Under Review',
  3: 'Quotation Prepared',
  4: 'Quotation Sent',
  5: 'Tentative',
  6: 'Confirmed',
  7: 'Preparation in Progress',
  8: 'Ready for Execution',
  9: 'In Progress',
  10: 'Completed',
  11: 'Cancelled',
  12: 'Rejected'
};

export const PAYMENT_STATUS_LABELS: Record<number, string> = {
  1: 'Unpaid',
  2: 'Partially Paid',
  3: 'Fully Paid',
  4: 'Overpaid',
  5: 'Refund Pending',
  6: 'Refunded'
};

@Injectable({ providedIn: 'root' })
export class QuotationOrderService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  createQuotation(payload: unknown): Observable<ApiResponse<QuotationDetailDto>> {
    return this.http.post<ApiResponse<QuotationDetailDto>>(`${this.apiUrl}/quotations`, payload);
  }

  getQuotations(pageNumber = 1, pageSize = 20, searchTerm = ''): Observable<ApiResponse<PagedResult<QuotationListItemDto>>> {
    let params = new HttpParams().set('pageNumber', pageNumber).set('pageSize', pageSize);
    if (searchTerm) params = params.set('searchTerm', searchTerm);
    return this.http.get<ApiResponse<PagedResult<QuotationListItemDto>>>(`${this.apiUrl}/quotations`, { params });
  }

  getQuotationById(id: string): Observable<ApiResponse<QuotationDetailDto>> {
    return this.http.get<ApiResponse<QuotationDetailDto>>(`${this.apiUrl}/quotations/${id}`);
  }

  sendQuotation(id: string): Observable<ApiResponse<QuotationDetailDto>> {
    return this.http.post<ApiResponse<QuotationDetailDto>>(`${this.apiUrl}/quotations/${id}/send`, {});
  }

  respondToQuotation(id: string, accept: boolean, requestChanges: boolean, feedbackNotes?: string): Observable<ApiResponse<QuotationDetailDto>> {
    return this.http.post<ApiResponse<QuotationDetailDto>>(`${this.apiUrl}/quotations/${id}/respond`, {
      accept,
      requestChanges,
      feedbackNotes
    });
  }

  convertToOrder(id: string): Observable<ApiResponse<OrderDetailDto>> {
    return this.http.post<ApiResponse<OrderDetailDto>>(`${this.apiUrl}/quotations/${id}/convert-to-order`, {});
  }

  downloadQuotationPdf(id: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/quotations/${id}/pdf`, { responseType: 'blob' });
  }

  getOrders(pageNumber = 1, pageSize = 20, classification = '', searchTerm = ''): Observable<ApiResponse<PagedResult<OrderListItemDto>>> {
    let params = new HttpParams().set('pageNumber', pageNumber).set('pageSize', pageSize);
    if (classification) params = params.set('classification', classification);
    if (searchTerm) params = params.set('searchTerm', searchTerm);
    return this.http.get<ApiResponse<PagedResult<OrderListItemDto>>>(`${this.apiUrl}/orders`, { params });
  }

  getCustomerOptions(): Observable<ApiResponse<{ customerProfileId: string; customerCode: string; fullName: string; primaryMobile: string }[]>> {
    return this.http.get<ApiResponse<{ customerProfileId: string; customerCode: string; fullName: string; primaryMobile: string }[]>>(
      `${this.apiUrl}/orders/customers`
    );
  }

  createManualOrder(payload: unknown): Observable<ApiResponse<OrderDetailDto>> {
    return this.http.post<ApiResponse<OrderDetailDto>>(`${this.apiUrl}/orders`, payload);
  }

  getOrderById(id: string): Observable<ApiResponse<OrderDetailDto>> {
    return this.http.get<ApiResponse<OrderDetailDto>>(`${this.apiUrl}/orders/${id}`);
  }

  updateOrderStatus(id: string, newStatus: number, remarks?: string, cancellationReason?: string): Observable<ApiResponse<OrderDetailDto>> {
    return this.http.patch<ApiResponse<OrderDetailDto>>(`${this.apiUrl}/orders/${id}/status`, {
      newStatus,
      remarks,
      cancellationReason
    });
  }

  downloadOrderPdf(id: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/orders/${id}/pdf`, { responseType: 'blob' });
  }

  buildWhatsAppShareUrl(mobile: string, message: string): string {
    const clean = mobile.replace(/\D/g, '');
    const phone = clean.length === 10 ? `91${clean}` : clean;
    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  }
}
