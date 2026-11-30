export interface CreateQuotePayload {
  categorySlug: string;
  productSlug: string;
  quantity: number;
  selectedOptions: Record<string, string>;
  customDimensions?: {
    width: number;
    height: number;
    unit: 'mm' | 'in';
  };
  orientation?: 'portrait' | 'landscape';
}

export interface SelectedOptionSnapshot {
  groupKey: string;
  groupLabel: string;
  value: string;
  label: string;
}

export interface QuoteBreakdown {
  unitPrice: number;
  subtotal: number;
  discountPercent: number;
  discountAmount: number;
  discountLabel: string | null;
  taxableAmount: number;
  taxRate: number;
  taxAmount: number;
  total: number;
  currency: string;
  isSamplePricing: boolean;
}

export interface QuoteSnapshot {
  quoteId: string;
  productId: string;
  categorySlug: string;
  productSlug: string;
  productName: string;
  quantity: number;
  selectedOptions: SelectedOptionSnapshot[];
  breakdown: QuoteBreakdown;
  createdAt: string;
  expiresAt: string;
}
