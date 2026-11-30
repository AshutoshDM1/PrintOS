import type { Database } from '../../../db/index.js';
import {
  catalogCategory,
  catalogProduct,
  catalogProductOptionGroup,
  catalogProductOptionValue,
} from '../../../db/schema.js';
import type { ModuleSeed } from '../../../seed/index.js';

const SEED_CATEGORIES = [
  {
    id: 'cat_labels_stickers',
    slug: 'labels-stickers',
    name: 'Labels & Stickers',
    tagline: 'Die-cut, vinyl & packaging',
    description:
      'Custom die-cut stickers, weatherproof vinyl decals, and roll or sheet packaging labels built to stick.',
    specs: 'Matte, gloss & clear vinyl',
    status: 'active' as const,
    sortOrder: 1,
  },
  {
    id: 'cat_race_event_numbers',
    slug: 'race-event-numbers',
    name: 'Race & Event Numbers',
    tagline: 'Marathon bibs & event IDs',
    description:
      'Tear-resistant marathon bibs, variable participant numbering, and custom sporting event identification.',
    specs: 'Tyvek & synthetic stock',
    status: 'active' as const,
    sortOrder: 2,
  },
  {
    id: 'cat_mtb_boards',
    slug: 'mtb-boards',
    name: 'MTB Boards',
    tagline: 'Handlebar & race plates',
    description:
      'Rigid mountain bike race number plates and zip-tie handlebar boards engineered for mud, trail, and speed.',
    specs: 'Pre-punched & UV-resistant',
    status: 'active' as const,
    sortOrder: 3,
  },
  {
    id: 'cat_stamps',
    slug: 'stamps',
    name: 'Stamps',
    tagline: 'Rubber, logo & business',
    description:
      'Precision-engraved rubber stamps, self-inking office stamps, and custom logo marks for packaging and paper.',
    specs: 'Self-inking & wood-mounted',
    status: 'active' as const,
    sortOrder: 4,
  },
  {
    id: 'cat_trophies',
    slug: 'trophies',
    name: 'Trophies',
    tagline: 'Engraved & acrylic awards',
    description:
      'Custom-cut acrylic awards, laser-engraved plaques, and event recognition trophies crafted for winners.',
    specs: 'Cast acrylic & metal plates',
    status: 'active' as const,
    sortOrder: 5,
  },
  {
    id: 'cat_laser_cut_work',
    slug: 'laser-cut-work',
    name: 'Laser-cut Work',
    tagline: 'Wood, acrylic & signage',
    description:
      'Custom laser-cut wooden and acrylic signage, dimensional lettering, and branded display pieces.',
    specs: 'Birch, walnut & cast acrylic',
    status: 'active' as const,
    sortOrder: 6,
  },
];

const SEED_PRODUCTS = [
  // Labels & Stickers (4)
  {
    id: 'prod_custom_die_cut_stickers',
    categoryId: 'cat_labels_stickers',
    slug: 'custom-die-cut-stickers',
    name: 'Custom Die-Cut Stickers',
    tagline: 'Sample custom vinyl sticker',
    description:
      'Weatherproof custom-cut vinyl stickers precision-trimmed around your artwork contour. Ideal for laptops, packaging, and merch.',
    status: 'active' as const,
    isSampleData: true,
    minQuantity: 25,
    maxQuantity: 5000,
    constraintsNote: 'Sample specification: 25–5,000 units per job.',
  },
  {
    id: 'prod_roll_packaging_labels',
    categoryId: 'cat_labels_stickers',
    slug: 'roll-packaging-labels',
    name: 'Roll Packaging Labels',
    tagline: 'Sample product roll labels',
    description:
      'Custom-sized adhesive labels wound on 3" cores for bottles, jars, boxes, and hand or machine application.',
    status: 'active' as const,
    isSampleData: true,
    minQuantity: 100,
    maxQuantity: 10000,
    constraintsNote: 'Sample specification: 100–10,000 labels per roll batch.',
  },
  {
    id: 'prod_clear_vinyl_decals',
    categoryId: 'cat_labels_stickers',
    slug: 'clear-vinyl-decals',
    name: 'Clear Vinyl Decals',
    tagline: 'Sample transparent decals',
    description:
      'Crystal-clear waterproof vinyl stickers with optional white-ink backing for glass, bottles, and minimalist packaging.',
    status: 'active' as const,
    isSampleData: true,
    minQuantity: 25,
    maxQuantity: 5000,
    constraintsNote: 'Sample specification: 25–5,000 clear decals per job.',
  },
  {
    id: 'prod_kiss_cut_sticker_sheets',
    categoryId: 'cat_labels_stickers',
    slug: 'kiss-cut-sticker-sheets',
    name: 'Kiss-Cut Sticker Sheets',
    tagline: 'Sample multi-sticker sheets',
    description:
      'Multiple peelable stickers arranged on a custom-printed backing sheet—perfect for event packs and retail merch.',
    status: 'active' as const,
    isSampleData: true,
    minQuantity: 25,
    maxQuantity: 2500,
    constraintsNote: 'Sample specification: 25–2,500 sheets per job.',
  },

  // Race & Event Numbers (3)
  {
    id: 'prod_custom_marathon_bibs',
    categoryId: 'cat_race_event_numbers',
    slug: 'custom-marathon-bibs',
    name: 'Custom Marathon Bibs',
    tagline: 'Sample tear-resistant race bib',
    description:
      'Lightweight, sweat-proof and tear-resistant running bibs with sequential or variable participant numbering.',
    status: 'active' as const,
    isSampleData: true,
    minQuantity: 25,
    maxQuantity: 10000,
    constraintsNote: 'Sample specification: 25–10,000 bibs per event batch.',
  },
  {
    id: 'prod_triathlon_cycle_bibs',
    categoryId: 'cat_race_event_numbers',
    slug: 'triathlon-cycle-bibs',
    name: 'Triathlon & Cycle Bibs',
    tagline: 'Sample waterproof multi-sport bib',
    description:
      'Heavy-duty waterproof synthetic bibs engineered for swim-to-bike transitions, rain, and high-speed cycling.',
    status: 'active' as const,
    isSampleData: true,
    minQuantity: 25,
    maxQuantity: 5000,
    constraintsNote: 'Sample specification: 25–5,000 bibs per batch.',
  },
  {
    id: 'prod_event_vip_passes',
    categoryId: 'cat_race_event_numbers',
    slug: 'event-vip-passes',
    name: 'Event VIP & Crew Passes',
    tagline: 'Sample laminated event badges',
    description:
      'Rigid, slot-punched event passes for race crew, media, and VIP zones with bold numbering or QR zones.',
    status: 'active' as const,
    isSampleData: true,
    minQuantity: 20,
    maxQuantity: 5000,
    constraintsNote: 'Sample specification: 20–5,000 passes per event.',
  },

  // MTB Boards (2)
  {
    id: 'prod_custom_mtb_plates',
    categoryId: 'cat_mtb_boards',
    slug: 'custom-mtb-number-plates',
    name: 'Custom MTB Number Plates',
    tagline: 'Sample handlebar race board',
    description:
      'Rigid, mud-proof mountain bike handlebar plates with pre-punched zip-tie slots and high-contrast race numbering.',
    status: 'active' as const,
    isSampleData: true,
    minQuantity: 10,
    maxQuantity: 2500,
    constraintsNote: 'Sample specification: 10–2,500 plates per event.',
  },
  {
    id: 'prod_enduro_fork_boards',
    categoryId: 'cat_mtb_boards',
    slug: 'enduro-fork-boards',
    name: 'Enduro & Downhill Fork Boards',
    tagline: 'Sample contoured fork plate',
    description:
      'Aerodynamic contoured fork plates built for enduro, downhill, and gravel stages with UV-cured ink.',
    status: 'active' as const,
    isSampleData: true,
    minQuantity: 10,
    maxQuantity: 2500,
    constraintsNote: 'Sample specification: 10–2,500 fork plates per batch.',
  },

  // Stamps (3)
  {
    id: 'prod_custom_rubber_stamps',
    categoryId: 'cat_stamps',
    slug: 'custom-rubber-stamps',
    name: 'Custom Logo & Text Stamps',
    tagline: 'Sample engraved rubber stamp',
    description:
      'Crisp laser-engraved rubber stamps for kraft packaging, mailers, invoices, and office branding.',
    status: 'active' as const,
    isSampleData: true,
    minQuantity: 1,
    maxQuantity: 500,
    constraintsNote: 'Sample specification: 1–500 stamps per order.',
  },
  {
    id: 'prod_self_inking_office_stamps',
    categoryId: 'cat_stamps',
    slug: 'self-inking-office-stamps',
    name: 'Self-Inking Office Stamps',
    tagline: 'Sample fast-action stamp',
    description:
      'Built-in replaceable ink pad for thousands of clean, rapid impressions on invoices, forms, and envelopes.',
    status: 'active' as const,
    isSampleData: true,
    minQuantity: 1,
    maxQuantity: 500,
    constraintsNote: 'Sample specification: 1–500 stamps per order.',
  },
  {
    id: 'prod_large_packaging_stamps',
    categoryId: 'cat_stamps',
    slug: 'large-packaging-stamps',
    name: 'Large Packaging Stamps',
    tagline: 'Sample oversized box stamp',
    description:
      'Extra-wide rocker and flat-mount rubber stamps designed for shipping cartons, pizza boxes, and tote bags.',
    status: 'active' as const,
    isSampleData: true,
    minQuantity: 1,
    maxQuantity: 200,
    constraintsNote: 'Sample specification: 1–200 oversized stamps per order.',
  },

  // Trophies (2)
  {
    id: 'prod_custom_acrylic_trophies',
    categoryId: 'cat_trophies',
    slug: 'custom-acrylic-trophies',
    name: 'Custom Acrylic Trophies',
    tagline: 'Sample UV-printed & cut awards',
    description:
      'Precision-cut clear or frosted cast acrylic trophies with full-color UV print or laser engraving on a weighted base.',
    status: 'active' as const,
    isSampleData: true,
    minQuantity: 1,
    maxQuantity: 500,
    constraintsNote: 'Sample specification: 1–500 trophies per order.',
  },
  {
    id: 'prod_engraved_award_plaques',
    categoryId: 'cat_trophies',
    slug: 'engraved-award-plaques',
    name: 'Engraved Award Plaques',
    tagline: 'Sample walnut & metal plaques',
    description:
      'Wall-mount or desk-stand recognition plaques with brushed metal faceplates and crisp laser-etched typography.',
    status: 'active' as const,
    isSampleData: true,
    minQuantity: 1,
    maxQuantity: 300,
    constraintsNote: 'Sample specification: 1–300 plaques per order.',
  },

  // Laser-cut Work (2)
  {
    id: 'prod_custom_laser_cut_signage',
    categoryId: 'cat_laser_cut_work',
    slug: 'custom-laser-cut-signage',
    name: 'Custom Laser-Cut Signage',
    tagline: 'Sample acrylic & wood signs',
    description:
      'Dimensional logo signage and custom-profile display boards laser-cut from birch plywood or cast acrylic.',
    status: 'active' as const,
    isSampleData: true,
    minQuantity: 1,
    maxQuantity: 200,
    constraintsNote: 'Sample specification: 1–200 custom signs per order.',
  },
  {
    id: 'prod_laser_cut_wooden_tags',
    categoryId: 'cat_laser_cut_work',
    slug: 'laser-cut-wooden-tags',
    name: 'Laser-Cut Wooden Tags & Keychains',
    tagline: 'Sample engraved wood pieces',
    description:
      'Custom-shaped laser-cut birch and walnut tags, event tokens, and branded keychains with clean charred edges.',
    status: 'active' as const,
    isSampleData: true,
    minQuantity: 25,
    maxQuantity: 5000,
    constraintsNote: 'Sample specification: 25–5,000 pieces per order.',
  },
];

type GroupDef = {
  id: string;
  productId: string;
  key: string;
  label: string;
  description: string;
  required: boolean;
  sortOrder: number;
  values: Array<{
    id: string;
    value: string;
    label: string;
    isDefault: boolean;
    sortOrder: number;
  }>;
};

const SEED_OPTION_GROUPS: GroupDef[] = [
  // 1. Custom Die-Cut Stickers
  {
    id: 'grp_sticker_shape',
    productId: 'prod_custom_die_cut_stickers',
    key: 'shape',
    label: 'Cut Shape',
    description: 'Sample cut contours available for custom vinyl stickers.',
    required: true,
    sortOrder: 1,
    values: [
      {
        id: 'val_shape_die_cut',
        value: 'die-cut',
        label: 'Custom Die-Cut',
        isDefault: true,
        sortOrder: 1,
      },
      { id: 'val_shape_circle', value: 'circle', label: 'Circle', isDefault: false, sortOrder: 2 },
      { id: 'val_shape_square', value: 'square', label: 'Square', isDefault: false, sortOrder: 3 },
      {
        id: 'val_shape_rounded',
        value: 'rounded-rect',
        label: 'Rounded Rectangle',
        isDefault: false,
        sortOrder: 4,
      },
    ],
  },
  {
    id: 'grp_sticker_material',
    productId: 'prod_custom_die_cut_stickers',
    key: 'material',
    label: 'Material',
    description: 'Sample adhesive vinyl substrates.',
    required: true,
    sortOrder: 2,
    values: [
      {
        id: 'val_mat_matte',
        value: 'matte-vinyl',
        label: 'Matte Vinyl',
        isDefault: true,
        sortOrder: 1,
      },
      {
        id: 'val_mat_gloss',
        value: 'gloss-vinyl',
        label: 'Gloss Vinyl',
        isDefault: false,
        sortOrder: 2,
      },
      {
        id: 'val_mat_clear',
        value: 'clear-vinyl',
        label: 'Clear Vinyl',
        isDefault: false,
        sortOrder: 3,
      },
    ],
  },
  {
    id: 'grp_sticker_finish',
    productId: 'prod_custom_die_cut_stickers',
    key: 'finish',
    label: 'Lamination Finish',
    description: 'Protective top coat for scratch and UV resistance.',
    required: true,
    sortOrder: 3,
    values: [
      {
        id: 'val_fin_uv',
        value: 'standard-uv',
        label: 'Standard UV Laminate',
        isDefault: true,
        sortOrder: 1,
      },
      {
        id: 'val_fin_soft',
        value: 'soft-touch',
        label: 'Matte Soft-Touch',
        isDefault: false,
        sortOrder: 2,
      },
    ],
  },
  {
    id: 'grp_sticker_size',
    productId: 'prod_custom_die_cut_stickers',
    key: 'size',
    label: 'Size',
    description: 'Sample bounding dimensions in inches.',
    required: true,
    sortOrder: 4,
    values: [
      { id: 'val_size_2x2', value: '2x2', label: '2" × 2"', isDefault: false, sortOrder: 1 },
      { id: 'val_size_3x3', value: '3x3', label: '3" × 3"', isDefault: true, sortOrder: 2 },
      { id: 'val_size_4x4', value: '4x4', label: '4" × 4"', isDefault: false, sortOrder: 3 },
      { id: 'val_size_5x5', value: '5x5', label: '5" × 5"', isDefault: false, sortOrder: 4 },
    ],
  },
  {
    id: 'grp_sticker_quantity',
    productId: 'prod_custom_die_cut_stickers',
    key: 'quantity',
    label: 'Quantity Tiers',
    description: 'Sample pack quantities (range 25–5,000).',
    required: true,
    sortOrder: 5,
    values: [
      { id: 'val_qty_50', value: '50', label: '50 pcs', isDefault: true, sortOrder: 1 },
      { id: 'val_qty_100', value: '100', label: '100 pcs', isDefault: false, sortOrder: 2 },
      { id: 'val_qty_250', value: '250', label: '250 pcs', isDefault: false, sortOrder: 3 },
      { id: 'val_qty_500', value: '500', label: '500 pcs', isDefault: false, sortOrder: 4 },
      { id: 'val_qty_1000', value: '1000', label: '1,000 pcs', isDefault: false, sortOrder: 5 },
    ],
  },

  // 2. Roll Packaging Labels
  {
    id: 'grp_roll_size',
    productId: 'prod_roll_packaging_labels',
    key: 'size',
    label: 'Label Size',
    description: 'Common packaging label dimensions.',
    required: true,
    sortOrder: 1,
    values: [
      { id: 'val_roll_2x2', value: '2x2', label: '2" × 2"', isDefault: true, sortOrder: 1 },
      { id: 'val_roll_3x2', value: '3x2', label: '3" × 2"', isDefault: false, sortOrder: 2 },
      { id: 'val_roll_4x3', value: '4x3', label: '4" × 3"', isDefault: false, sortOrder: 3 },
    ],
  },
  {
    id: 'grp_roll_material',
    productId: 'prod_roll_packaging_labels',
    key: 'material',
    label: 'Stock',
    description: 'Label face material.',
    required: true,
    sortOrder: 2,
    values: [
      {
        id: 'val_roll_bopp',
        value: 'matte-bopp',
        label: 'Waterproof Matte BOPP',
        isDefault: true,
        sortOrder: 1,
      },
      {
        id: 'val_roll_kraft',
        value: 'kraft-paper',
        label: 'Textured Kraft Paper',
        isDefault: false,
        sortOrder: 2,
      },
    ],
  },
  {
    id: 'grp_roll_qty',
    productId: 'prod_roll_packaging_labels',
    key: 'quantity',
    label: 'Quantity Tiers',
    description: 'Roll batch quantities.',
    required: true,
    sortOrder: 3,
    values: [
      { id: 'val_roll_q100', value: '100', label: '100 labels', isDefault: true, sortOrder: 1 },
      { id: 'val_roll_q250', value: '250', label: '250 labels', isDefault: false, sortOrder: 2 },
      { id: 'val_roll_q500', value: '500', label: '500 labels', isDefault: false, sortOrder: 3 },
      {
        id: 'val_roll_q1000',
        value: '1000',
        label: '1,000 labels',
        isDefault: false,
        sortOrder: 4,
      },
    ],
  },

  // 3. Clear Vinyl Decals
  {
    id: 'grp_clear_size',
    productId: 'prod_clear_vinyl_decals',
    key: 'size',
    label: 'Decal Size',
    description: 'Sample decal dimensions.',
    required: true,
    sortOrder: 1,
    values: [
      { id: 'val_clr_2x2', value: '2x2', label: '2" × 2"', isDefault: false, sortOrder: 1 },
      { id: 'val_clr_3x3', value: '3x3', label: '3" × 3"', isDefault: true, sortOrder: 2 },
      { id: 'val_clr_4x4', value: '4x4', label: '4" × 4"', isDefault: false, sortOrder: 3 },
    ],
  },
  {
    id: 'grp_clear_ink',
    productId: 'prod_clear_vinyl_decals',
    key: 'white_ink',
    label: 'White Ink Backing',
    description: 'Opaque white underbase for vibrant colors on dark surfaces.',
    required: true,
    sortOrder: 2,
    values: [
      {
        id: 'val_clr_w_yes',
        value: 'with-white',
        label: 'With White Ink Layer',
        isDefault: true,
        sortOrder: 1,
      },
      {
        id: 'val_clr_w_no',
        value: 'no-white',
        label: 'Translucent (No White)',
        isDefault: false,
        sortOrder: 2,
      },
    ],
  },
  {
    id: 'grp_clear_qty',
    productId: 'prod_clear_vinyl_decals',
    key: 'quantity',
    label: 'Quantity Tiers',
    description: 'Sample pack quantities.',
    required: true,
    sortOrder: 3,
    values: [
      { id: 'val_clr_q50', value: '50', label: '50 pcs', isDefault: true, sortOrder: 1 },
      { id: 'val_clr_q100', value: '100', label: '100 pcs', isDefault: false, sortOrder: 2 },
      { id: 'val_clr_q250', value: '250', label: '250 pcs', isDefault: false, sortOrder: 3 },
    ],
  },

  // 4. Kiss-Cut Sticker Sheets
  {
    id: 'grp_sheet_size',
    productId: 'prod_kiss_cut_sticker_sheets',
    key: 'size',
    label: 'Sheet Size',
    description: 'Backing sheet dimensions.',
    required: true,
    sortOrder: 1,
    values: [
      { id: 'val_sht_a5', value: 'a5', label: 'A5 (5.8" × 8.3")', isDefault: true, sortOrder: 1 },
      { id: 'val_sht_a4', value: 'a4', label: 'A4 (8.3" × 11.7")', isDefault: false, sortOrder: 2 },
    ],
  },
  {
    id: 'grp_sheet_finish',
    productId: 'prod_kiss_cut_sticker_sheets',
    key: 'finish',
    label: 'Finish',
    description: 'Protective laminate finish.',
    required: true,
    sortOrder: 2,
    values: [
      {
        id: 'val_sht_matte',
        value: 'matte',
        label: 'Matte Laminate',
        isDefault: true,
        sortOrder: 1,
      },
      {
        id: 'val_sht_gloss',
        value: 'gloss',
        label: 'Gloss Laminate',
        isDefault: false,
        sortOrder: 2,
      },
    ],
  },
  {
    id: 'grp_sheet_qty',
    productId: 'prod_kiss_cut_sticker_sheets',
    key: 'quantity',
    label: 'Quantity Tiers',
    description: 'Sample sheet quantities.',
    required: true,
    sortOrder: 3,
    values: [
      { id: 'val_sht_q25', value: '25', label: '25 sheets', isDefault: true, sortOrder: 1 },
      { id: 'val_sht_q50', value: '50', label: '50 sheets', isDefault: false, sortOrder: 2 },
      { id: 'val_sht_q100', value: '100', label: '100 sheets', isDefault: false, sortOrder: 3 },
    ],
  },

  // 5. Custom Marathon Bibs
  {
    id: 'grp_bib_size',
    productId: 'prod_custom_marathon_bibs',
    key: 'size',
    label: 'Bib Size',
    description: 'Standard race bib dimensions.',
    required: true,
    sortOrder: 1,
    values: [
      {
        id: 'val_bib_7x5',
        value: '7x5',
        label: '7" × 5" (Compact)',
        isDefault: false,
        sortOrder: 1,
      },
      {
        id: 'val_bib_8x6',
        value: '8x6',
        label: '8" × 6" (Standard)',
        isDefault: true,
        sortOrder: 2,
      },
      { id: 'val_bib_9x7', value: '9x7', label: '9" × 7" (Large)', isDefault: false, sortOrder: 3 },
    ],
  },
  {
    id: 'grp_bib_material',
    productId: 'prod_custom_marathon_bibs',
    key: 'material',
    label: 'Stock Material',
    description: 'Tear-resistant event substrates.',
    required: true,
    sortOrder: 2,
    values: [
      {
        id: 'val_bib_tyvek',
        value: 'tyvek',
        label: 'Tear-Proof Tyvek',
        isDefault: true,
        sortOrder: 1,
      },
      {
        id: 'val_bib_synth',
        value: 'synthetic',
        label: 'Waterproof Synthetic',
        isDefault: false,
        sortOrder: 2,
      },
    ],
  },
  {
    id: 'grp_bib_numbering',
    productId: 'prod_custom_marathon_bibs',
    key: 'numbering',
    label: 'Numbering Mode',
    description: 'How participant numbers are printed.',
    required: true,
    sortOrder: 3,
    values: [
      {
        id: 'val_bib_seq',
        value: 'sequential',
        label: 'Sequential Numbering',
        isDefault: true,
        sortOrder: 1,
      },
      {
        id: 'val_bib_csv',
        value: 'custom-csv',
        label: 'Custom Name + Number',
        isDefault: false,
        sortOrder: 2,
      },
    ],
  },
  {
    id: 'grp_bib_holes',
    productId: 'prod_custom_marathon_bibs',
    key: 'pin_holes',
    label: 'Corner Pin Holes',
    description: 'Pre-punched safety pin holes.',
    required: true,
    sortOrder: 4,
    values: [
      {
        id: 'val_bib_4h',
        value: 'four-corners',
        label: '4 Pre-Punched Corners',
        isDefault: true,
        sortOrder: 1,
      },
      { id: 'val_bib_0h', value: 'no-holes', label: 'Unpunched', isDefault: false, sortOrder: 2 },
    ],
  },
  {
    id: 'grp_bib_qty',
    productId: 'prod_custom_marathon_bibs',
    key: 'quantity',
    label: 'Quantity Tiers',
    description: 'Sample event pack sizes.',
    required: true,
    sortOrder: 5,
    values: [
      { id: 'val_bib_q50', value: '50', label: '50 bibs', isDefault: true, sortOrder: 1 },
      { id: 'val_bib_q100', value: '100', label: '100 bibs', isDefault: false, sortOrder: 2 },
      { id: 'val_bib_q250', value: '250', label: '250 bibs', isDefault: false, sortOrder: 3 },
      { id: 'val_bib_q500', value: '500', label: '500 bibs', isDefault: false, sortOrder: 4 },
    ],
  },

  // 6. Triathlon & Cycle Bibs
  {
    id: 'grp_tri_size',
    productId: 'prod_triathlon_cycle_bibs',
    key: 'size',
    label: 'Bib Size',
    description: 'Compact multi-sport dimensions.',
    required: true,
    sortOrder: 1,
    values: [
      { id: 'val_tri_6x4', value: '6x4', label: '6" × 4" (Aero)', isDefault: true, sortOrder: 1 },
      {
        id: 'val_tri_8x5',
        value: '8x5',
        label: '8" × 5" (Standard)',
        isDefault: false,
        sortOrder: 2,
      },
    ],
  },
  {
    id: 'grp_tri_qty',
    productId: 'prod_triathlon_cycle_bibs',
    key: 'quantity',
    label: 'Quantity Tiers',
    description: 'Sample event pack sizes.',
    required: true,
    sortOrder: 2,
    values: [
      { id: 'val_tri_q50', value: '50', label: '50 bibs', isDefault: true, sortOrder: 1 },
      { id: 'val_tri_q100', value: '100', label: '100 bibs', isDefault: false, sortOrder: 2 },
      { id: 'val_tri_q250', value: '250', label: '250 bibs', isDefault: false, sortOrder: 3 },
    ],
  },

  // 7. Event VIP & Crew Passes
  {
    id: 'grp_pass_size',
    productId: 'prod_event_vip_passes',
    key: 'size',
    label: 'Pass Size',
    description: 'Badge dimensions.',
    required: true,
    sortOrder: 1,
    values: [
      { id: 'val_pass_3x4', value: '3x4', label: '3" × 4"', isDefault: true, sortOrder: 1 },
      { id: 'val_pass_4x6', value: '4x6', label: '4" × 6"', isDefault: false, sortOrder: 2 },
    ],
  },
  {
    id: 'grp_pass_qty',
    productId: 'prod_event_vip_passes',
    key: 'quantity',
    label: 'Quantity Tiers',
    description: 'Sample pass batch sizes.',
    required: true,
    sortOrder: 2,
    values: [
      { id: 'val_pass_q50', value: '50', label: '50 passes', isDefault: true, sortOrder: 1 },
      { id: 'val_pass_q100', value: '100', label: '100 passes', isDefault: false, sortOrder: 2 },
      { id: 'val_pass_q250', value: '250', label: '250 passes', isDefault: false, sortOrder: 3 },
    ],
  },

  // 8. Custom MTB Number Plates
  {
    id: 'grp_mtb_size',
    productId: 'prod_custom_mtb_plates',
    key: 'size',
    label: 'Plate Size',
    description: 'Handlebar plate profile.',
    required: true,
    sortOrder: 1,
    values: [
      {
        id: 'val_mtb_compact',
        value: 'compact',
        label: 'Compact Trail (7" × 6")',
        isDefault: false,
        sortOrder: 1,
      },
      {
        id: 'val_mtb_std',
        value: 'standard',
        label: 'Standard Enduro (8" × 7")',
        isDefault: true,
        sortOrder: 2,
      },
    ],
  },
  {
    id: 'grp_mtb_material',
    productId: 'prod_custom_mtb_plates',
    key: 'material',
    label: 'Plate Material',
    description: 'Rigid weatherproof board stock.',
    required: true,
    sortOrder: 2,
    values: [
      {
        id: 'val_mtb_hdpe',
        value: 'hdpe-plastic',
        label: 'Rigid HDPE Plastic',
        isDefault: true,
        sortOrder: 1,
      },
      {
        id: 'val_mtb_pc',
        value: 'polycarbonate',
        label: 'Heavy-Duty Polycarbonate',
        isDefault: false,
        sortOrder: 2,
      },
    ],
  },
  {
    id: 'grp_mtb_finish',
    productId: 'prod_custom_mtb_plates',
    key: 'finish',
    label: 'Surface Finish',
    description: 'UV-resistant trail lamination.',
    required: true,
    sortOrder: 3,
    values: [
      {
        id: 'val_mtb_matte',
        value: 'matte-uv',
        label: 'Matte Anti-Glare UV',
        isDefault: true,
        sortOrder: 1,
      },
      {
        id: 'val_mtb_gloss',
        value: 'gloss-uv',
        label: 'High-Gloss UV',
        isDefault: false,
        sortOrder: 2,
      },
    ],
  },
  {
    id: 'grp_mtb_qty',
    productId: 'prod_custom_mtb_plates',
    key: 'quantity',
    label: 'Quantity Tiers',
    description: 'Sample race batch quantities.',
    required: true,
    sortOrder: 4,
    values: [
      { id: 'val_mtb_q25', value: '25', label: '25 plates', isDefault: true, sortOrder: 1 },
      { id: 'val_mtb_q50', value: '50', label: '50 plates', isDefault: false, sortOrder: 2 },
      { id: 'val_mtb_q100', value: '100', label: '100 plates', isDefault: false, sortOrder: 3 },
    ],
  },

  // 9. Enduro & Downhill Fork Boards
  {
    id: 'grp_fork_material',
    productId: 'prod_enduro_fork_boards',
    key: 'material',
    label: 'Board Material',
    description: 'Impact-resistant flex polymer.',
    required: true,
    sortOrder: 1,
    values: [
      {
        id: 'val_fork_hdpe',
        value: 'hdpe-plastic',
        label: 'Flex HDPE',
        isDefault: true,
        sortOrder: 1,
      },
      {
        id: 'val_fork_pc',
        value: 'polycarbonate',
        label: 'Pro Polycarbonate',
        isDefault: false,
        sortOrder: 2,
      },
    ],
  },
  {
    id: 'grp_fork_qty',
    productId: 'prod_enduro_fork_boards',
    key: 'quantity',
    label: 'Quantity Tiers',
    description: 'Sample race batch quantities.',
    required: true,
    sortOrder: 2,
    values: [
      { id: 'val_fork_q25', value: '25', label: '25 boards', isDefault: true, sortOrder: 1 },
      { id: 'val_fork_q50', value: '50', label: '50 boards', isDefault: false, sortOrder: 2 },
      { id: 'val_fork_q100', value: '100', label: '100 boards', isDefault: false, sortOrder: 3 },
    ],
  },

  // 10. Custom Logo & Text Stamps
  {
    id: 'grp_stamp_size',
    productId: 'prod_custom_rubber_stamps',
    key: 'size',
    label: 'Impression Size',
    description: 'Maximum imprint area.',
    required: true,
    sortOrder: 1,
    values: [
      {
        id: 'val_st_sm',
        value: 'small',
        label: 'Small (38 × 14 mm)',
        isDefault: true,
        sortOrder: 1,
      },
      {
        id: 'val_st_md',
        value: 'medium',
        label: 'Medium (58 × 22 mm)',
        isDefault: false,
        sortOrder: 2,
      },
      {
        id: 'val_st_lg',
        value: 'large',
        label: 'Large (70 × 30 mm)',
        isDefault: false,
        sortOrder: 3,
      },
    ],
  },
  {
    id: 'grp_stamp_mount',
    productId: 'prod_custom_rubber_stamps',
    key: 'mount',
    label: 'Stamp Mount',
    description: 'Choose self-inking or traditional wood handle.',
    required: true,
    sortOrder: 2,
    values: [
      {
        id: 'val_st_self',
        value: 'self-inking',
        label: 'Self-Inking Stamp',
        isDefault: true,
        sortOrder: 1,
      },
      {
        id: 'val_st_wood',
        value: 'wood-handle',
        label: 'Classic Wood-Mounted',
        isDefault: false,
        sortOrder: 2,
      },
    ],
  },
  {
    id: 'grp_stamp_ink',
    productId: 'prod_custom_rubber_stamps',
    key: 'ink_color',
    label: 'Ink Pad Color',
    description: 'Included ink pad color.',
    required: true,
    sortOrder: 3,
    values: [
      { id: 'val_st_blk', value: 'black', label: 'Black Ink', isDefault: true, sortOrder: 1 },
      { id: 'val_st_blu', value: 'blue', label: 'Blue Ink', isDefault: false, sortOrder: 2 },
      { id: 'val_st_red', value: 'red', label: 'Red Ink', isDefault: false, sortOrder: 3 },
    ],
  },
  {
    id: 'grp_stamp_qty',
    productId: 'prod_custom_rubber_stamps',
    key: 'quantity',
    label: 'Quantity Tiers',
    description: 'Order from 1 stamp.',
    required: true,
    sortOrder: 4,
    values: [
      { id: 'val_st_q1', value: '1', label: '1 stamp', isDefault: true, sortOrder: 1 },
      { id: 'val_st_q5', value: '5', label: '5 stamps', isDefault: false, sortOrder: 2 },
      { id: 'val_st_q10', value: '10', label: '10 stamps', isDefault: false, sortOrder: 3 },
    ],
  },

  // 11. Self-Inking Office Stamps
  {
    id: 'grp_office_size',
    productId: 'prod_self_inking_office_stamps',
    key: 'size',
    label: 'Impression Size',
    description: 'Standard office stamp sizes.',
    required: true,
    sortOrder: 1,
    values: [
      {
        id: 'val_off_sm',
        value: 'small',
        label: 'Small (38 × 14 mm)',
        isDefault: true,
        sortOrder: 1,
      },
      {
        id: 'val_off_md',
        value: 'medium',
        label: 'Medium (58 × 22 mm)',
        isDefault: false,
        sortOrder: 2,
      },
    ],
  },
  {
    id: 'grp_office_ink',
    productId: 'prod_self_inking_office_stamps',
    key: 'ink_color',
    label: 'Ink Color',
    description: 'Built-in pad color.',
    required: true,
    sortOrder: 2,
    values: [
      { id: 'val_off_blk', value: 'black', label: 'Black Ink', isDefault: true, sortOrder: 1 },
      { id: 'val_off_blu', value: 'blue', label: 'Blue Ink', isDefault: false, sortOrder: 2 },
    ],
  },
  {
    id: 'grp_office_qty',
    productId: 'prod_self_inking_office_stamps',
    key: 'quantity',
    label: 'Quantity Tiers',
    description: 'Order from 1 stamp.',
    required: true,
    sortOrder: 3,
    values: [
      { id: 'val_off_q1', value: '1', label: '1 stamp', isDefault: true, sortOrder: 1 },
      { id: 'val_off_q5', value: '5', label: '5 stamps', isDefault: false, sortOrder: 2 },
      { id: 'val_off_q10', value: '10', label: '10 stamps', isDefault: false, sortOrder: 3 },
    ],
  },

  // 12. Large Packaging Stamps
  {
    id: 'grp_pkg_size',
    productId: 'prod_large_packaging_stamps',
    key: 'size',
    label: 'Box Stamp Size',
    description: 'Oversized carton imprint area.',
    required: true,
    sortOrder: 1,
    values: [
      { id: 'val_pkg_4x3', value: '4x3', label: '4" × 3"', isDefault: true, sortOrder: 1 },
      {
        id: 'val_pkg_6x4',
        value: '6x4',
        label: '6" × 4" (Rocker)',
        isDefault: false,
        sortOrder: 2,
      },
    ],
  },
  {
    id: 'grp_pkg_qty',
    productId: 'prod_large_packaging_stamps',
    key: 'quantity',
    label: 'Quantity Tiers',
    description: 'Order from 1 stamp.',
    required: true,
    sortOrder: 2,
    values: [
      { id: 'val_pkg_q1', value: '1', label: '1 stamp', isDefault: true, sortOrder: 1 },
      { id: 'val_pkg_q5', value: '5', label: '5 stamps', isDefault: false, sortOrder: 2 },
    ],
  },

  // 13. Custom Acrylic Trophies
  {
    id: 'grp_trophy_size',
    productId: 'prod_custom_acrylic_trophies',
    key: 'size',
    label: 'Trophy Height',
    description: 'Standard award heights.',
    required: true,
    sortOrder: 1,
    values: [
      { id: 'val_trp_6in', value: '6in', label: '6" Tall', isDefault: true, sortOrder: 1 },
      { id: 'val_trp_8in', value: '8in', label: '8" Tall', isDefault: false, sortOrder: 2 },
      { id: 'val_trp_10in', value: '10in', label: '10" Tall', isDefault: false, sortOrder: 3 },
    ],
  },
  {
    id: 'grp_trophy_material',
    productId: 'prod_custom_acrylic_trophies',
    key: 'material',
    label: 'Acrylic Finish',
    description: 'Cast acrylic thickness and finish.',
    required: true,
    sortOrder: 2,
    values: [
      {
        id: 'val_trp_clr',
        value: 'clear-10mm',
        label: '10mm Clear Acrylic',
        isDefault: true,
        sortOrder: 1,
      },
      {
        id: 'val_trp_frs',
        value: 'frosted-10mm',
        label: '10mm Frosted Acrylic',
        isDefault: false,
        sortOrder: 2,
      },
    ],
  },

  // 14. Engraved Award Plaques
  {
    id: 'grp_plaque_size',
    productId: 'prod_engraved_award_plaques',
    key: 'size',
    label: 'Plaque Size',
    description: 'Standard plaque dimensions.',
    required: true,
    sortOrder: 1,
    values: [
      { id: 'val_plq_7x9', value: '7x9', label: '7" × 9"', isDefault: true, sortOrder: 1 },
      { id: 'val_plq_9x12', value: '9x12', label: '9" × 12"', isDefault: false, sortOrder: 2 },
    ],
  },

  // 15. Custom Laser-Cut Signage
  {
    id: 'grp_sign_size',
    productId: 'prod_custom_laser_cut_signage',
    key: 'size',
    label: 'Sign Size',
    description: 'Bounding size of the laser-cut piece.',
    required: true,
    sortOrder: 1,
    values: [
      { id: 'val_sgn_12x12', value: '12x12', label: '12" × 12"', isDefault: true, sortOrder: 1 },
      { id: 'val_sgn_18x12', value: '18x12', label: '18" × 12"', isDefault: false, sortOrder: 2 },
      { id: 'val_sgn_24x18', value: '24x18', label: '24" × 18"', isDefault: false, sortOrder: 3 },
    ],
  },
  {
    id: 'grp_sign_material',
    productId: 'prod_custom_laser_cut_signage',
    key: 'material',
    label: 'Material',
    description: 'Laser-cut substrate.',
    required: true,
    sortOrder: 2,
    values: [
      {
        id: 'val_sgn_birch',
        value: 'birch-6mm',
        label: '6mm Birch Plywood',
        isDefault: true,
        sortOrder: 1,
      },
      {
        id: 'val_sgn_acr',
        value: 'black-acrylic-5mm',
        label: '5mm Cast Acrylic',
        isDefault: false,
        sortOrder: 2,
      },
    ],
  },

  // 16. Laser-Cut Wooden Tags & Keychains
  {
    id: 'grp_tag_size',
    productId: 'prod_laser_cut_wooden_tags',
    key: 'size',
    label: 'Tag Size',
    description: 'Cut dimensions per piece.',
    required: true,
    sortOrder: 1,
    values: [
      { id: 'val_tag_2x2', value: '2x2', label: '2" × 2"', isDefault: true, sortOrder: 1 },
      { id: 'val_tag_3x2', value: '3x2', label: '3" × 2"', isDefault: false, sortOrder: 2 },
    ],
  },
];

export const catalogSeed: ModuleSeed = {
  name: 'catalog',
  async clear(database: Database) {
    await database.delete(catalogProductOptionValue);
    await database.delete(catalogProductOptionGroup);
    await database.delete(catalogProduct);
    await database.delete(catalogCategory);
  },
  async run(database: Database) {
    await database.insert(catalogCategory).values(SEED_CATEGORIES);
    await database.insert(catalogProduct).values(SEED_PRODUCTS);

    for (const group of SEED_OPTION_GROUPS) {
      const { values, ...groupRow } = group;
      await database.insert(catalogProductOptionGroup).values(groupRow);
      if (values.length > 0) {
        await database.insert(catalogProductOptionValue).values(
          values.map((v) => ({
            ...v,
            groupId: groupRow.id,
          })),
        );
      }
    }
  },
};
