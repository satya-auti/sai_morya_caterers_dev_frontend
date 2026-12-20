export interface FunctionTypeDto {
  id: string;
  name: string;
  description?: string;
  displayOrder: number;
  isActive: boolean;
}

export interface MenuCategoryDto {
  id: string;
  name: string;
  description?: string;
  displayOrder: number;
  isActive: boolean;
}

export interface FoodItemDto {
  id: string;
  name: string;
  marathiName?: string;
  menuCategoryId: string;
  menuCategoryName: string;
  description?: string;
  foodType: number;
  suitableMealTypes: string;
  preparationNotes?: string;
  imageUrl?: string;
  isActive: boolean;
}

export interface MenuPackageDto {
  id: string;
  name: string;
  description?: string;
  packageCategory: string;
  functionTypeId?: string;
  functionTypeName?: string;
  pricePerPerson: number;
  minGuestCount: number;
  maxGuestCount?: number;
  additionalCharges: number;
  imageUrl?: string;
  isActive: boolean;
  items: {
    foodItemId: string;
    name: string;
    marathiName?: string;
    foodType: number;
    displayOrder: number;
  }[];
}

export interface InquiryListItemDto {
  id: string;
  inquiryNumber: string;
  customerName: string;
  customerMobile: string;
  functionName: string;
  functionTypeName: string;
  functionStartDate: string;
  functionEndDate: string;
  villageOrCity: string;
  expectedTotalGuests: number;
  mealCount: number;
  status: number;
  createdAtUtc: string;
}

export interface InquiryDetailDto {
  id: string;
  inquiryNumber: string;
  customerId: string;
  customerCode: string;
  customerName: string;
  customerEmail: string;
  customerMobile: string;
  functionName: string;
  functionTypeId: string;
  functionTypeName: string;
  functionStartDate: string;
  functionEndDate: string;
  functionStartTime?: string;
  functionEndTime?: string;
  venueName: string;
  venueAddress: string;
  villageOrCity: string;
  taluka: string;
  district: string;
  state: string;
  pinCode: string;
  googleMapsLink?: string;
  contactPersonName: string;
  contactMobile: string;
  alternateContactNumber?: string;
  expectedTotalGuests: number;
  specialRequirements?: string;
  additionalNotes?: string;
  internalNotes?: string;
  status: number;
  createdAtUtc: string;
  mealSchedules: {
    id: string;
    mealDate: string;
    mealType: number;
    mealStartTime?: string;
    mealEndTime?: string;
    expectedGuests: number;
    menuPackageId?: string;
    menuPackageName?: string;
    foodTypePreference: number;
    requiresJainFood: boolean;
    requiresFastingFood: boolean;
    specialFoodInstructions?: string;
    additionalFoodItemsText?: string;
    serviceRequirements?: string;
    selectedFoodItems: {
      foodItemId: string;
      name: string;
      marathiName?: string;
      foodType: number;
    }[];
  }[];
  additionalServices: {
    serviceName: string;
    details?: string;
  }[];
}

export const FOOD_TYPE_LABELS: Record<number, string> = {
  1: 'Vegetarian',
  2: 'Non-Vegetarian',
  3: 'Jain',
  4: 'Vegan',
  5: 'Fasting'
};

export const MEAL_TYPE_LABELS: Record<number, string> = {
  1: 'Morning Tea',
  2: 'Breakfast',
  3: 'Brunch',
  4: 'Lunch',
  5: 'Evening Snacks',
  6: 'Dinner',
  7: 'Midnight Snacks'
};

export const INQUIRY_STATUS_LABELS: Record<number, string> = {
  1: 'New Inquiry',
  2: 'Under Review',
  3: 'Quotation Prepared',
  4: 'Quotation Sent',
  5: 'Converted to Order',
  6: 'Rejected',
  7: 'Cancelled'
};
