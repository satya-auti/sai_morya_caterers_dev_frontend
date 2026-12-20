export type UserRole = 'Customer' | 'Manager' | 'Employee' | 'Admin';

export interface UserSummary {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  primaryMobile: string;
  roles: UserRole[];
  status: number;
}

export interface AuthResponse {
  accessToken: string;
  accessTokenExpiresAtUtc: string;
  refreshToken: string;
  refreshTokenExpiresAtUtc: string;
  user: UserSummary;
}

export interface LoginRequest {
  identifier: string;
  password: string;
}

export interface RegisterCustomerRequest {
  firstName: string;
  lastName: string;
  email: string;
  primaryMobile: string;
  alternateMobile?: string;
  whatsAppNumber?: string;
  addressLine1: string;
  addressLine2?: string;
  villageOrCity: string;
  taluka: string;
  district: string;
  state: string;
  pinCode: string;
  password: string;
  confirmPassword: string;
}

export interface ProfileDto {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  primaryMobile: string;
  alternateMobile?: string;
  whatsAppNumber?: string;
  status: number;
  roles: UserRole[];
  lastLoginAtUtc?: string;
  customerAddress?: {
    customerCode: string;
    addressLine1: string;
    addressLine2?: string;
    villageOrCity: string;
    taluka: string;
    district: string;
    state: string;
    pinCode: string;
    registrationDateUtc: string;
  };
}

export interface UserListItem {
  id: string;
  fullName: string;
  email: string;
  primaryMobile: string;
  roles: UserRole[];
  status: number;
  createdAtUtc: string;
  lastLoginAtUtc?: string;
}
