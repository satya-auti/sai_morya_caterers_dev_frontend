import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, PagedResult } from '../models/api-response.model';

export interface IngredientDto {
  id: string;
  name: string;
  marathiName?: string;
  category: number;
  baseUnit: number;
  purchaseUnit: number;
  unitConversionFactor: number;
  defaultPurchaseRate: number;
  defaultSupplierName?: string;
  minimumStockLevel: number;
  availableStockQuantity: number;
  isActive: boolean;
}

export interface RecipeDto {
  id: string;
  foodItemId: string;
  foodItemName: string;
  foodItemMarathiName?: string;
  recipeName: string;
  standardServingCount: number;
  preparationNotes?: string;
  isDefault: boolean;
  isActive: boolean;
  ingredients: {
    id: string;
    ingredientId: string;
    ingredientName: string;
    marathiName?: string;
    requiredQuantity: number;
    unit: number;
    wastagePercentage: number;
    notes?: string;
  }[];
}

export interface OrderDishRecipeOptionDto {
  foodItemId: string;
  foodItemName: string;
  marathiName?: string;
  variants: {
    recipeId: string;
    recipeName: string;
    isDefault: boolean;
  }[];
}

export interface KiranaListItemDto {
  id: string;
  ingredientId: string;
  ingredientName: string;
  marathiName?: string;
  category: number;
  calculatedQuantity: number;
  additionalQuantity: number;
  finalRequiredQuantity: number;
  availableStock: number;
  purchaseQuantity: number;
  unit: number;
  estimatedUnitRate: number;
  actualUnitRate: number;
  estimatedTotalAmount: number;
  actualTotalAmount: number;
  purchaseStatus: number;
  supplierName?: string;
  remarks?: string;
  isManuallyModified: boolean;
}

export interface KiranaListDetailDto {
  id: string;
  orderId: string;
  orderNumber: string;
  functionName: string;
  functionStartDate: string;
  venueLocation: string;
  customerName: string;
  expectedTotalGuests: number;
  versionNumber: number;
  isLocked: boolean;
  totalEstimatedCost: number;
  totalActualCost: number;
  generatedAtUtc: string;
  items: KiranaListItemDto[];
}

export interface CustomerKiranaExportDto {
  orderNumber: string;
  functionName: string;
  functionStartDate: string;
  functionEndDate: string;
  expectedTotalGuests: number;
  customerName: string;
  customerMobile: string;
  eventAddress: string;
  catererName: string;
  catererMobile: string;
  mealMenus: {
    mealDate: string;
    mealType: number;
    expectedGuests: number;
    menuItems: string[];
  }[];
  items: {
    ingredientName: string;
    marathiName?: string;
    quantity: number;
    unit: number;
  }[];
}

export const INGREDIENT_CATEGORY_LABELS: Record<number, string> = {
  1: 'Rice',
  2: 'Wheat & Flour',
  3: 'Pulses',
  4: 'Vegetables',
  5: 'Fruits',
  6: 'Spices',
  7: 'Cooking Oil',
  8: 'Dairy Products',
  9: 'Sugar & Sweets',
  10: 'Dry Fruits',
  11: 'Beverages',
  12: 'Disposable Items',
  13: 'Cleaning Materials',
  14: 'Other'
};

export const UNIT_LABELS: Record<number, string> = {
  1: 'kg',
  2: 'g',
  3: 'L',
  4: 'ml',
  5: 'pcs',
  6: 'pkt',
  7: 'box',
  8: 'bag',
  9: 'btl',
  10: 'doz'
};

export const KIRANA_STATUS_LABELS: Record<number, string> = {
  1: 'Pending',
  2: 'Partially Purchased',
  3: 'Purchased',
  4: 'Cancelled'
};

@Injectable({ providedIn: 'root' })
export class KiranaService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  getIngredients(pageNumber = 1, pageSize = 50, searchTerm = ''): Observable<ApiResponse<PagedResult<IngredientDto>>> {
    let params = new HttpParams().set('pageNumber', pageNumber).set('pageSize', pageSize);
    if (searchTerm) params = params.set('searchTerm', searchTerm);
    return this.http.get<ApiResponse<PagedResult<IngredientDto>>>(`${this.apiUrl}/ingredients`, { params });
  }

  createIngredient(payload: unknown): Observable<ApiResponse<IngredientDto>> {
    return this.http.post<ApiResponse<IngredientDto>>(`${this.apiUrl}/ingredients`, payload);
  }

  getRecipes(includeInactive = true): Observable<ApiResponse<RecipeDto[]>> {
    return this.http.get<ApiResponse<RecipeDto[]>>(`${this.apiUrl}/recipes`, {
      params: new HttpParams().set('includeInactive', includeInactive)
    });
  }

  saveRecipe(payload: unknown): Observable<ApiResponse<RecipeDto>> {
    return this.http.post<ApiResponse<RecipeDto>>(`${this.apiUrl}/recipes`, payload);
  }

  setRecipeStatus(id: string, isActive: boolean): Observable<ApiResponse<RecipeDto>> {
    return this.http.patch<ApiResponse<RecipeDto>>(`${this.apiUrl}/recipes/${id}/status`, {}, {
      params: new HttpParams().set('isActive', isActive)
    });
  }

  getKiranaByOrder(orderId: string): Observable<ApiResponse<KiranaListDetailDto | null>> {
    return this.http.get<ApiResponse<KiranaListDetailDto | null>>(`${this.apiUrl}/kirana/order/${orderId}`);
  }

  getOrderRecipeOptions(orderId: string): Observable<ApiResponse<OrderDishRecipeOptionDto[]>> {
    return this.http.get<ApiResponse<OrderDishRecipeOptionDto[]>>(`${this.apiUrl}/kirana/order/${orderId}/recipe-options`);
  }

  generateKirana(
    orderId: string,
    forceOverwrite = false,
    selectedRecipes?: Record<string, string>
  ): Observable<ApiResponse<KiranaListDetailDto>> {
    return this.http.post<ApiResponse<KiranaListDetailDto>>(
      `${this.apiUrl}/kirana/order/${orderId}/generate`,
      { forceOverwrite, selectedRecipes },
      { params: new HttpParams().set('forceOverwrite', forceOverwrite) }
    );
  }

  updateKiranaItem(kiranaListId: string, itemId: string, payload: unknown): Observable<ApiResponse<KiranaListDetailDto>> {
    return this.http.put<ApiResponse<KiranaListDetailDto>>(`${this.apiUrl}/kirana/${kiranaListId}/items/${itemId}`, payload);
  }

  setLock(kiranaListId: string, isLocked: boolean): Observable<ApiResponse<KiranaListDetailDto>> {
    return this.http.patch<ApiResponse<KiranaListDetailDto>>(
      `${this.apiUrl}/kirana/${kiranaListId}/lock`,
      {},
      { params: new HttpParams().set('isLocked', isLocked) }
    );
  }

  downloadPdf(orderId: string, includeFinancials: boolean): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/kirana/order/${orderId}/pdf`, {
      params: new HttpParams().set('includeFinancials', includeFinancials),
      responseType: 'blob'
    });
  }

  downloadExcel(orderId: string, includeFinancials: boolean): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/kirana/order/${orderId}/excel`, {
      params: new HttpParams().set('includeFinancials', includeFinancials),
      responseType: 'blob'
    });
  }

  downloadCustomerPdf(orderId: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/kirana/order/${orderId}/customer-pdf`, {
      responseType: 'blob'
    });
  }

  getCustomerShareData(orderId: string): Observable<ApiResponse<CustomerKiranaExportDto>> {
    return this.http.get<ApiResponse<CustomerKiranaExportDto>>(`${this.apiUrl}/kirana/order/${orderId}/customer-share-data`);
  }
}
