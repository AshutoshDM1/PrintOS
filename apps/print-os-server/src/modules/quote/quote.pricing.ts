import type {
  PricingOptionAdjustmentDTO,
  PricingQuantityBreakDTO,
  QuoteBreakdownDTO,
  SelectedOptionSnapshotDTO,
} from '@print-os/api-contract';

export interface PricingRuleForCalculation {
  currency: string;
  taxRate: number;
  baseUnitPrice: number;
  optionAdjustments: PricingOptionAdjustmentDTO[];
  quantityBreaks: PricingQuantityBreakDTO[];
  isSamplePricing: boolean;
}

export interface OptionGroupForPricing {
  key: string;
  label: string;
  required: boolean;
  values: Array<{
    value: string;
    label: string;
  }>;
}

export interface ProductForPricing {
  id: string;
  slug: string;
  name: string;
  status: 'active' | 'coming_soon' | 'archived';
  isSampleData: boolean;
  minQuantity: number;
  maxQuantity: number;
  optionGroups: OptionGroupForPricing[];
  pricingRule?: PricingRuleForCalculation | null;
}

export class QuoteValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'QuoteValidationError';
  }
}

const TAX_RATE = 0.18;
export const QUOTE_TTL_MS = 15 * 60 * 1000;

function roundCurrency(amount: number): number {
  return Math.round(amount * 100) / 100;
}

export function getVolumeDiscount(quantity: number): {
  percent: number;
  label: string | null;
} {
  if (quantity >= 1000) return { percent: 32, label: '32% volume discount (1,000+ pcs)' };
  if (quantity >= 500) return { percent: 25, label: '25% volume discount (500+ pcs)' };
  if (quantity >= 250) return { percent: 18, label: '18% volume discount (250+ pcs)' };
  if (quantity >= 100) return { percent: 10, label: '10% volume discount (100+ pcs)' };
  return { percent: 0, label: null };
}

function computeUnitPriceForProduct(slug: string, resolved: Map<string, string>): number {
  switch (slug) {
    case 'custom-die-cut-stickers': {
      const base = { '2x2': 12, '3x3': 18, '4x4': 26, '5x5': 35 }[resolved.get('size') ?? ''];
      const matMult = { 'matte-vinyl': 1, 'gloss-vinyl': 1, 'clear-vinyl': 1.15 }[
        resolved.get('material') ?? ''
      ];
      const finSurcharge = { 'standard-uv': 0, 'soft-touch': 3 }[resolved.get('finish') ?? ''];
      const shapeMult = { 'die-cut': 1.05, circle: 1, square: 1, 'rounded-rect': 1 }[
        resolved.get('shape') ?? ''
      ];
      if (
        base === undefined ||
        matMult === undefined ||
        finSurcharge === undefined ||
        shapeMult === undefined
      ) {
        throw new QuoteValidationError('Unsupported sticker option combination.');
      }
      return roundCurrency(base * matMult * shapeMult + finSurcharge);
    }

    case 'roll-packaging-labels': {
      const base = { '2x2': 6, '3x2': 8, '4x3': 11 }[resolved.get('size') ?? ''];
      const matMult = { 'matte-bopp': 1.1, 'kraft-paper': 1 }[resolved.get('material') ?? ''];
      if (base === undefined || matMult === undefined) {
        throw new QuoteValidationError('Unsupported roll label option combination.');
      }
      return roundCurrency(base * matMult);
    }

    case 'clear-vinyl-decals': {
      const base = { '2x2': 14, '3x3': 21, '4x4': 30 }[resolved.get('size') ?? ''];
      const inkMult = { 'with-white': 1.15, 'no-white': 1 }[resolved.get('white_ink') ?? ''];
      if (base === undefined || inkMult === undefined) {
        throw new QuoteValidationError('Unsupported clear decal option combination.');
      }
      return roundCurrency(base * inkMult);
    }

    case 'kiss-cut-sticker-sheets': {
      const base = { a5: 65, a4: 110 }[resolved.get('size') ?? ''];
      const finSurcharge = { matte: 5, gloss: 0 }[resolved.get('finish') ?? ''];
      if (base === undefined || finSurcharge === undefined) {
        throw new QuoteValidationError('Unsupported sticker sheet option combination.');
      }
      return roundCurrency(base + finSurcharge);
    }

    case 'custom-marathon-bibs': {
      const base = { '7x5': 20, '8x6': 24, '9x7': 30 }[resolved.get('size') ?? ''];
      const matMult = { tyvek: 1, synthetic: 1.2 }[resolved.get('material') ?? ''];
      const numSurcharge = { sequential: 0, 'custom-csv': 5 }[resolved.get('numbering') ?? ''];
      const holeSurcharge = { 'four-corners': 1, 'no-holes': 0 }[resolved.get('pin_holes') ?? ''];
      if (
        base === undefined ||
        matMult === undefined ||
        numSurcharge === undefined ||
        holeSurcharge === undefined
      ) {
        throw new QuoteValidationError('Unsupported race bib option combination.');
      }
      return roundCurrency(base * matMult + numSurcharge + holeSurcharge);
    }

    case 'triathlon-cycle-bibs': {
      const base = { '6x4': 22, '8x5': 28 }[resolved.get('size') ?? ''];
      if (base === undefined) {
        throw new QuoteValidationError('Unsupported triathlon bib option combination.');
      }
      return base;
    }

    case 'event-vip-passes': {
      const base = { '3x4': 32, '4x6': 44 }[resolved.get('size') ?? ''];
      if (base === undefined) {
        throw new QuoteValidationError('Unsupported event pass option combination.');
      }
      return base;
    }

    case 'custom-mtb-number-plates': {
      const base = { compact: 45, standard: 58 }[resolved.get('size') ?? ''];
      const matMult = { 'hdpe-plastic': 1, polycarbonate: 1.25 }[resolved.get('material') ?? ''];
      const finSurcharge = { 'matte-uv': 4, 'gloss-uv': 0 }[resolved.get('finish') ?? ''];
      if (base === undefined || matMult === undefined || finSurcharge === undefined) {
        throw new QuoteValidationError('Unsupported MTB plate option combination.');
      }
      return roundCurrency(base * matMult + finSurcharge);
    }

    case 'enduro-fork-boards': {
      const base = { 'hdpe-plastic': 52, polycarbonate: 68 }[resolved.get('material') ?? ''];
      if (base === undefined) {
        throw new QuoteValidationError('Unsupported fork board option combination.');
      }
      return base;
    }

    case 'custom-rubber-stamps': {
      const base = { small: 280, medium: 420, large: 590 }[resolved.get('size') ?? ''];
      const mountMult = { 'self-inking': 1.25, 'wood-handle': 1 }[resolved.get('mount') ?? ''];
      if (base === undefined || mountMult === undefined) {
        throw new QuoteValidationError('Unsupported stamp option combination.');
      }
      return roundCurrency(base * mountMult);
    }

    case 'self-inking-office-stamps': {
      const base = { small: 340, medium: 490 }[resolved.get('size') ?? ''];
      if (base === undefined) {
        throw new QuoteValidationError('Unsupported office stamp option combination.');
      }
      return base;
    }

    case 'large-packaging-stamps': {
      const base = { '4x3': 780, '6x4': 1150 }[resolved.get('size') ?? ''];
      if (base === undefined) {
        throw new QuoteValidationError('Unsupported packaging stamp option combination.');
      }
      return base;
    }

    case 'custom-acrylic-trophies': {
      const base = { '6in': 650, '8in': 890, '10in': 1180 }[resolved.get('size') ?? ''];
      const matMult = { 'clear-10mm': 1, 'frosted-10mm': 1.1 }[resolved.get('material') ?? ''];
      if (base === undefined || matMult === undefined) {
        throw new QuoteValidationError('Unsupported trophy option combination.');
      }
      return roundCurrency(base * matMult);
    }

    case 'engraved-award-plaques': {
      const base = { '7x9': 720, '9x12': 1050 }[resolved.get('size') ?? ''];
      if (base === undefined) {
        throw new QuoteValidationError('Unsupported plaque option combination.');
      }
      return base;
    }

    case 'custom-laser-cut-signage': {
      const base = { '12x12': 950, '18x12': 1350, '24x18': 2100 }[resolved.get('size') ?? ''];
      const matMult = { 'birch-6mm': 1, 'black-acrylic-5mm': 1.25 }[resolved.get('material') ?? ''];
      if (base === undefined || matMult === undefined) {
        throw new QuoteValidationError('Unsupported signage option combination.');
      }
      return roundCurrency(base * matMult);
    }

    case 'laser-cut-wooden-tags': {
      const base = { '2x2': 28, '3x2': 38 }[resolved.get('size') ?? ''];
      if (base === undefined) {
        throw new QuoteValidationError('Unsupported wooden tag option combination.');
      }
      return base;
    }

    default:
      throw new QuoteValidationError(`Pricing model is not configured for "${slug}".`);
  }
}

function computeUnitPriceFromRule(
  rule: PricingRuleForCalculation,
  resolved: Map<string, string>,
): number {
  let price = rule.baseUnitPrice;

  for (const adj of rule.optionAdjustments) {
    if (adj.type === 'multiplier' && resolved.get(adj.groupKey) === adj.optionValue) {
      price *= adj.amount;
    }
  }

  for (const adj of rule.optionAdjustments) {
    if (adj.type === 'fixed' && resolved.get(adj.groupKey) === adj.optionValue) {
      price += adj.amount;
    }
  }

  const rounded = roundCurrency(price);
  if (!Number.isFinite(rounded) || rounded <= 0) {
    throw new QuoteValidationError(
      'Configured pricing rule produces an invalid or non-positive unit price.',
    );
  }
  return rounded;
}

function getDiscountFromRule(
  breaks: PricingQuantityBreakDTO[],
  quantity: number,
): { percent: number; label: string | null } {
  const sorted = [...breaks].sort((a, b) => b.minQuantity - a.minQuantity);
  const matched = sorted.find((b) => quantity >= b.minQuantity);
  if (!matched || matched.discountPercent <= 0) {
    return { percent: 0, label: null };
  }
  return { percent: matched.discountPercent, label: matched.label };
}

export function validateAndComputeQuote(
  product: ProductForPricing,
  selectedOptionsInput: Record<string, string>,
  quantity: number,
  options?: {
    allowInactivePreview?: boolean;
    customDimensions?: { width: number; height: number; unit: 'mm' | 'in' } | undefined;
    orientation?: 'portrait' | 'landscape' | undefined;
  },
): {
  selectedOptions: SelectedOptionSnapshotDTO[];
  breakdown: QuoteBreakdownDTO;
} {
  if (!options?.allowInactivePreview && product.status !== 'active') {
    throw new QuoteValidationError(
      `Product "${product.name}" is not currently available for quoting.`,
    );
  }

  if (
    !Number.isInteger(quantity) ||
    quantity < product.minQuantity ||
    quantity > product.maxQuantity
  ) {
    throw new QuoteValidationError(
      `Quantity must be between ${product.minQuantity} and ${product.maxQuantity} units.`,
    );
  }

  const groupsByKey = new Map(product.optionGroups.map((g) => [g.key, g]));

  for (const key of Object.keys(selectedOptionsInput)) {
    if (key === 'quantity' || key === 'custom_dimensions' || key === 'orientation') continue;
    if (!groupsByKey.has(key)) {
      throw new QuoteValidationError(`Unsupported option group "${key}".`);
    }
  }

  const selectedOptions: SelectedOptionSnapshotDTO[] = [];
  const resolvedValues = new Map<string, string>();

  for (const group of product.optionGroups) {
    if (group.key === 'quantity') continue;

    const chosenValue = selectedOptionsInput[group.key];
    if (!chosenValue) {
      if (group.required) {
        throw new QuoteValidationError(`Missing required option "${group.label}".`);
      }
      continue;
    }

    const matched = group.values.find((v) => v.value === chosenValue);
    if (!matched) {
      throw new QuoteValidationError(
        `Invalid selection "${chosenValue}" for option "${group.label}".`,
      );
    }

    resolvedValues.set(group.key, matched.value);
    selectedOptions.push({
      groupKey: group.key,
      groupLabel: group.label,
      value: matched.value,
      label: matched.label,
    });
  }

  const rule = product.pricingRule;
  let unitPrice = rule
    ? computeUnitPriceFromRule(rule, resolvedValues)
    : computeUnitPriceForProduct(product.slug, resolvedValues);

  if (options?.customDimensions) {
    const { width, height, unit } = options.customDimensions;
    const widthIn = unit === 'mm' ? width / 25.4 : width;
    const heightIn = unit === 'mm' ? height / 25.4 : height;
    const areaSqIn = widthIn * heightIn;
    const areaFactor = Math.min(6, Math.max(0.5, areaSqIn / 9));
    unitPrice = roundCurrency(unitPrice * areaFactor);
    selectedOptions.push({
      groupKey: 'custom_dimensions',
      groupLabel: 'Custom Size',
      value: `${width}x${height}_${unit}`,
      label: `${width} × ${height} ${unit}`,
    });
  }

  if (options?.orientation) {
    selectedOptions.push({
      groupKey: 'orientation',
      groupLabel: 'Orientation',
      value: options.orientation,
      label: options.orientation === 'portrait' ? 'Portrait' : 'Landscape',
    });
  }
  const subtotal = roundCurrency(unitPrice * quantity);
  const discount = rule
    ? getDiscountFromRule(rule.quantityBreaks, quantity)
    : getVolumeDiscount(quantity);
  const discountAmount = roundCurrency((subtotal * discount.percent) / 100);
  const taxableAmount = roundCurrency(subtotal - discountAmount);
  const taxRate = rule ? rule.taxRate : TAX_RATE;
  const taxAmount = roundCurrency(taxableAmount * taxRate);
  const total = roundCurrency(taxableAmount + taxAmount);

  return {
    selectedOptions,
    breakdown: {
      unitPrice,
      subtotal,
      discountPercent: discount.percent,
      discountAmount,
      discountLabel: discount.label,
      taxableAmount,
      taxRate,
      taxAmount,
      total,
      currency: rule ? rule.currency : 'INR',
      isSamplePricing: rule ? rule.isSamplePricing || product.isSampleData : product.isSampleData,
    },
  };
}
