import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, PagedResult } from '../models/api-response.model';
import { InquiryDetailDto, InquiryListItemDto } from '../models/catering.models';

@Injectable({ providedIn: 'root' })
export class InquiryService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/inquiries`;

  createInquiry(payload: unknown): Observable<ApiResponse<InquiryDetailDto>> {
    return this.http.post<ApiResponse<InquiryDetailDto>>(this.baseUrl, payload);
  }

  getInquiries(query: {
    pageNumber: number;
    pageSize: number;
    searchTerm?: string;
    status?: number | null;
  }): Observable<ApiResponse<PagedResult<InquiryListItemDto>>> {
    let params = new HttpParams()
      .set('pageNumber', query.pageNumber)
      .set('pageSize', query.pageSize);
    if (query.searchTerm) params = params.set('searchTerm', query.searchTerm);
    if (query.status !== null && query.status !== undefined) params = params.set('status', query.status);
    return this.http.get<ApiResponse<PagedResult<InquiryListItemDto>>>(this.baseUrl, { params });
  }

  getById(id: string): Observable<ApiResponse<InquiryDetailDto>> {
    return this.http.get<ApiResponse<InquiryDetailDto>>(`${this.baseUrl}/${id}`);
  }

  updateStatus(id: string, status: number, internalNotes?: string): Observable<ApiResponse<InquiryDetailDto>> {
    return this.http.patch<ApiResponse<InquiryDetailDto>>(`${this.baseUrl}/${id}/status`, {
      status,
      internalNotes
    });
  }
}
