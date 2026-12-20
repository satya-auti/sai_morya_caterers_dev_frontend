import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, PagedResult } from '../models/api-response.model';
import { FoodItemDto, FunctionTypeDto, MenuCategoryDto, MenuPackageDto } from '../models/catering.models';

@Injectable({ providedIn: 'root' })
export class MenuService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  getFunctionTypes(activeOnly = false): Observable<ApiResponse<FunctionTypeDto[]>> {
    return this.http.get<ApiResponse<FunctionTypeDto[]>>(`${this.apiUrl}/function-types`, {
      params: new HttpParams().set('activeOnly', activeOnly)
    });
  }

  createFunctionType(payload: Omit<FunctionTypeDto, 'id'>): Observable<ApiResponse<FunctionTypeDto>> {
    return this.http.post<ApiResponse<FunctionTypeDto>>(`${this.apiUrl}/function-types`, payload);
  }

  getCategories(activeOnly = false): Observable<ApiResponse<MenuCategoryDto[]>> {
    return this.http.get<ApiResponse<MenuCategoryDto[]>>(`${this.apiUrl}/menus/categories`, {
      params: new HttpParams().set('activeOnly', activeOnly)
    });
  }

  createCategory(payload: Omit<MenuCategoryDto, 'id'>): Observable<ApiResponse<MenuCategoryDto>> {
    return this.http.post<ApiResponse<MenuCategoryDto>>(`${this.apiUrl}/menus/categories`, payload);
  }

  getFoodItems(query: {
    pageNumber?: number;
    pageSize?: number;
    searchTerm?: string;
    categoryId?: string;
    activeOnly?: boolean;
  }): Observable<ApiResponse<PagedResult<FoodItemDto>>> {
    let params = new HttpParams()
      .set('pageNumber', query.pageNumber ?? 1)
      .set('pageSize', query.pageSize ?? 50);
    if (query.searchTerm) params = params.set('searchTerm', query.searchTerm);
    if (query.categoryId) params = params.set('categoryId', query.categoryId);
    if (query.activeOnly) params = params.set('activeOnly', true);
    return this.http.get<ApiResponse<PagedResult<FoodItemDto>>>(`${this.apiUrl}/menus/food-items`, { params });
  }

  createFoodItem(payload: Record<string, unknown>): Observable<ApiResponse<FoodItemDto>> {
    return this.http.post<ApiResponse<FoodItemDto>>(`${this.apiUrl}/menus/food-items`, payload);
  }

  getPackages(activeOnly = false): Observable<ApiResponse<MenuPackageDto[]>> {
    return this.http.get<ApiResponse<MenuPackageDto[]>>(`${this.apiUrl}/menus/packages`, {
      params: new HttpParams().set('activeOnly', activeOnly)
    });
  }

  createPackage(payload: Record<string, unknown>): Observable<ApiResponse<MenuPackageDto>> {
    return this.http.post<ApiResponse<MenuPackageDto>>(`${this.apiUrl}/menus/packages`, payload);
  }
}
