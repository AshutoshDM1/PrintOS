export interface CustomerAddress {
  id: string;
  userId: string;
  label: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export interface CustomerProfileMe {
  userId: string;
  email: string;
  name: string;
  fullName: string;
  companyName: string | null;
  phone: string | null;
  avatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
  addresses: CustomerAddress[];
  stats: {
    totalOrders: number;
    totalDrafts: number;
  };
}

export interface UpdateProfilePayload {
  fullName: string;
  companyName?: string | null;
  phone?: string | null;
}

export interface CreateAddressPayload {
  label: string;
  line1: string;
  line2?: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault?: boolean;
}
