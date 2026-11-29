export type CategoryStatus = 'active' | 'coming_soon';
export type ProductStatus = 'active' | 'coming_soon' | 'archived';

export interface CatalogCategory {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  specs: string;
  status: CategoryStatus;
  sortOrder: number;
}

export interface ProductOptionValue {
  id: string;
  value: string;
  label: string;
  isDefault: boolean;
  sortOrder: number;
}

export interface ProductOptionGroup {
  id: string;
  key: string;
  label: string;
  description: string | null;
  required: boolean;
  sortOrder: number;
  values: ProductOptionValue[];
}

export interface CatalogProductSummary {
  id: string;
  categoryId: string;
  categorySlug: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  status: ProductStatus;
  isSampleData: boolean;
  minQuantity: number;
  maxQuantity: number;
}

export interface CatalogProductDetail extends CatalogProductSummary {
  constraintsNote: string | null;
  optionGroups: ProductOptionGroup[];
}

export interface ListCategoriesResponse {
  items: CatalogCategory[];
}

export interface GetCategoryResponse {
  category: CatalogCategory;
  products: CatalogProductSummary[];
}
