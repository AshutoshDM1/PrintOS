import type {
  DraftOrderStatus,
  OrderStatus,
  QuoteBreakdownDTO,
  SelectedOptionSnapshotDTO,
  ShippingAddressDTO,
} from '@print-os/api-contract';
import { inArray } from 'drizzle-orm';
import sharp from 'sharp';
import { artworkUpload, draftOrder, order, proofVersion } from '../../../db/schema.js';
import { supabaseAdmin } from '../../../lib/supabase.js';
import type { ModuleSeed } from '../../../seed/index.js';

const ARTWORK_BUCKET = 'printos-artwork-private';
const PROOF_BUCKET = 'printos-proofs-private';
const SEED_ARTWORK_PATH = 'seed/sample-artwork.png';
const SEED_PROOF_PATH = 'seed/sample-proof.png';

async function ensureSeedStorageFiles() {
  const { data: buckets } = await supabaseAdmin.storage.listBuckets();
  const names = new Set((buckets ?? []).map((b) => b.name));

  for (const bucket of [ARTWORK_BUCKET, PROOF_BUCKET]) {
    if (!names.has(bucket)) {
      await supabaseAdmin.storage.createBucket(bucket, {
        public: false,
        fileSizeLimit: 15 * 1024 * 1024,
      });
    }
  }

  const samplePng = await sharp({
    create: {
      width: 800,
      height: 600,
      channels: 4,
      background: { r: 255, g: 232, b: 117, alpha: 1 },
    },
  })
    .composite([
      {
        input: Buffer.from(
          `<svg width="800" height="600" xmlns="http://www.w3.org/2000/svg">
            <rect x="40" y="40" width="720" height="520" rx="28" fill="#FFFFFF" stroke="#171717" stroke-width="6"/>
            <rect x="72" y="72" width="656" height="456" rx="16" fill="none" stroke="#171717" stroke-width="2" stroke-dasharray="10 8" stroke-opacity="0.45"/>
            <text x="400" y="280" text-anchor="middle" font-family="Arial, sans-serif" font-size="44" font-weight="bold" fill="#171717">PrintOS Sample Proof</text>
            <text x="400" y="335" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" fill="#525252">Prepress verified · Safe bleed &amp; trim</text>
          </svg>`,
        ),
        top: 0,
        left: 0,
      },
    ])
    .png()
    .toBuffer();

  await Promise.all([
    supabaseAdmin.storage.from(ARTWORK_BUCKET).upload(SEED_ARTWORK_PATH, samplePng, {
      contentType: 'image/png',
      upsert: true,
    }),
    supabaseAdmin.storage.from(PROOF_BUCKET).upload(SEED_PROOF_PATH, samplePng, {
      contentType: 'image/png',
      upsert: true,
    }),
  ]);
}

interface SeedOrderSpec {
  id: string;
  orderNumber: string;
  draftOrderId: string;
  artworkId: string;
  quoteId: string;
  userId: string;
  artworkFileName: string;
  productId: string;
  categorySlug: string;
  productSlug: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  discountPercent: number;
  status: OrderStatus;
  daysAgo: number;
  shippingAddress: ShippingAddressDTO;
  selectedOptions: SelectedOptionSnapshotDTO[];
}

const daysAgoDate = (daysAgo: number) => {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - daysAgo);
  date.setUTCHours(10, 30, 0, 0);
  return date;
};

const buildBreakdown = (
  quantity: number,
  unitPrice: number,
  discountPercent: number,
): QuoteBreakdownDTO => {
  const subtotal = Math.round(quantity * unitPrice * 100) / 100;
  const discountAmount = Math.round(subtotal * (discountPercent / 100) * 100) / 100;
  const taxableAmount = Math.round((subtotal - discountAmount) * 100) / 100;
  const taxRate = 0.18;
  const taxAmount = Math.round(taxableAmount * taxRate * 100) / 100;
  const total = Math.round((taxableAmount + taxAmount) * 100) / 100;

  return {
    unitPrice,
    subtotal,
    discountPercent,
    discountAmount,
    discountLabel: discountPercent > 0 ? `${discountPercent}% volume tier` : null,
    taxableAmount,
    taxRate,
    taxAmount,
    total,
    currency: 'INR',
    isSamplePricing: false,
  };
};

const SEED_ORDERS: SeedOrderSpec[] = [
  {
    id: 'seed-ord-1',
    orderNumber: 'POS-2026-1001',
    draftOrderId: 'seed-drf-1',
    artworkId: 'seed-art-1',
    quoteId: 'seed-qt-1',
    userId: '00000000-0000-4000-8000-000000000002',
    artworkFileName: 'vertex-diecut-logo.png',
    productId: 'prod_custom_die_cut_stickers',
    categorySlug: 'labels-stickers',
    productSlug: 'custom-die-cut-stickers',
    productName: 'Custom Die-Cut Stickers',
    quantity: 220,
    unitPrice: 20,
    discountPercent: 0,
    status: 'completed',
    daysAgo: 8,
    shippingAddress: {
      fullName: 'Aarav Mehta',
      email: 'aarav@vertexprints.com',
      phone: '+91 98201 44510',
      line1: 'Plot 14, Industrial Estate, Andheri East',
      line2: 'Near MIDC Gate 2',
      city: 'Mumbai',
      state: 'Maharashtra',
      postalCode: '400093',
      country: 'India',
    },
    selectedOptions: [
      { groupKey: 'material', groupLabel: 'Material', value: 'matte-vinyl', label: 'Matte Vinyl' },
      { groupKey: 'size', groupLabel: 'Size', value: '3x3', label: '3" x 3"' },
    ],
  },
  {
    id: 'seed-ord-2',
    orderNumber: 'POS-2026-1002',
    draftOrderId: 'seed-drf-2',
    artworkId: 'seed-art-2',
    quoteId: 'seed-qt-2',
    userId: '00000000-0000-4000-8000-000000000003',
    artworkFileName: 'chroma-marathon-bibs.pdf',
    productId: 'prod_marathon_race_bibs',
    categorySlug: 'race-event-numbers',
    productSlug: 'marathon-race-bibs',
    productName: 'Marathon Race Bibs',
    quantity: 450,
    unitPrice: 22,
    discountPercent: 0,
    status: 'completed',
    daysAgo: 6,
    shippingAddress: {
      fullName: 'Priya Sharma',
      email: 'priya@studiochroma.in',
      phone: '+91 98112 77823',
      line1: '22B, Hauz Khas Village',
      line2: '2nd Floor',
      city: 'New Delhi',
      state: 'Delhi',
      postalCode: '110016',
      country: 'India',
    },
    selectedOptions: [
      { groupKey: 'stock', groupLabel: 'Stock', value: 'tyvek', label: 'Tear-Resistant Tyvek' },
    ],
  },
  {
    id: 'seed-ord-3',
    orderNumber: 'POS-2026-1003',
    draftOrderId: 'seed-drf-3',
    artworkId: 'seed-art-3',
    quoteId: 'seed-qt-3',
    userId: '00000000-0000-4000-8000-000000000004',
    artworkFileName: 'kapoor-packaging-rolls.png',
    productId: 'prod_roll_packaging_labels',
    categorySlug: 'labels-stickers',
    productSlug: 'roll-packaging-labels',
    productName: 'Roll Packaging Labels',
    quantity: 750,
    unitPrice: 9.5,
    discountPercent: 0,
    status: 'shipped',
    daysAgo: 4,
    shippingAddress: {
      fullName: 'Rohan Kapoor',
      email: 'rohan@kapoorpackaging.co',
      phone: '+91 97654 33109',
      line1: 'Sector 18, Udyog Vihar Phase IV',
      line2: '',
      city: 'Gurugram',
      state: 'Haryana',
      postalCode: '122015',
      country: 'India',
    },
    selectedOptions: [
      { groupKey: 'finish', groupLabel: 'Finish', value: 'gloss-bopp', label: 'Gloss BOPP' },
    ],
  },
  {
    id: 'seed-ord-4',
    orderNumber: 'POS-2026-1004',
    draftOrderId: 'seed-drf-4',
    artworkId: 'seed-art-4',
    quoteId: 'seed-qt-4',
    userId: '00000000-0000-4000-8000-000000000002',
    artworkFileName: 'trail-enduro-plate.png',
    productId: 'prod_mtb_handlebar_plates',
    categorySlug: 'mtb-boards',
    productSlug: 'mtb-handlebar-plates',
    productName: 'MTB Handlebar Race Plates',
    quantity: 280,
    unitPrice: 48,
    discountPercent: 0,
    status: 'in_production',
    daysAgo: 3,
    shippingAddress: {
      fullName: 'Aarav Mehta',
      email: 'aarav@vertexprints.com',
      phone: '+91 98201 44510',
      line1: 'Plot 14, Industrial Estate, Andheri East',
      line2: 'Near MIDC Gate 2',
      city: 'Mumbai',
      state: 'Maharashtra',
      postalCode: '400093',
      country: 'India',
    },
    selectedOptions: [
      { groupKey: 'thickness', groupLabel: 'Thickness', value: '1mm-pvc', label: '1mm Rigid PVC' },
    ],
  },
  {
    id: 'seed-ord-5',
    orderNumber: 'POS-2026-1005',
    draftOrderId: 'seed-drf-5',
    artworkId: 'seed-art-5',
    quoteId: 'seed-qt-5',
    userId: '00000000-0000-4000-8000-000000000003',
    artworkFileName: 'chroma-self-ink-stamp.png',
    productId: 'prod_self_inking_stamps',
    categorySlug: 'stamps',
    productSlug: 'self-inking-stamps',
    productName: 'Self-Inking Logo Stamps',
    quantity: 35,
    unitPrice: 280,
    discountPercent: 0,
    status: 'in_production',
    daysAgo: 2,
    shippingAddress: {
      fullName: 'Priya Sharma',
      email: 'priya@studiochroma.in',
      phone: '+91 98112 77823',
      line1: '22B, Hauz Khas Village',
      line2: '2nd Floor',
      city: 'New Delhi',
      state: 'Delhi',
      postalCode: '110016',
      country: 'India',
    },
    selectedOptions: [
      { groupKey: 'ink', groupLabel: 'Ink Color', value: 'black', label: 'Midnight Black' },
    ],
  },
  {
    id: 'seed-ord-6',
    orderNumber: 'POS-2026-1006',
    draftOrderId: 'seed-drf-6',
    artworkId: 'seed-art-6',
    quoteId: 'seed-qt-6',
    userId: '00000000-0000-4000-8000-000000000004',
    artworkFileName: 'annual-summit-trophies.png',
    productId: 'prod_acrylic_awards',
    categorySlug: 'trophies',
    productSlug: 'acrylic-awards',
    productName: 'Engraved Acrylic Awards',
    quantity: 20,
    unitPrice: 640,
    discountPercent: 0,
    status: 'paid',
    daysAgo: 1,
    shippingAddress: {
      fullName: 'Rohan Kapoor',
      email: 'rohan@kapoorpackaging.co',
      phone: '+91 97654 33109',
      line1: 'Sector 18, Udyog Vihar Phase IV',
      line2: '',
      city: 'Gurugram',
      state: 'Haryana',
      postalCode: '122015',
      country: 'India',
    },
    selectedOptions: [
      {
        groupKey: 'thickness',
        groupLabel: 'Thickness',
        value: '12mm',
        label: '12mm Clear Acrylic',
      },
    ],
  },
  {
    id: 'seed-ord-7',
    orderNumber: 'POS-2026-1007',
    draftOrderId: 'seed-drf-7',
    artworkId: 'seed-art-7',
    quoteId: 'seed-qt-7',
    userId: '00000000-0000-4000-8000-000000000002',
    artworkFileName: 'clear-vinyl-bottle-labels.png',
    productId: 'prod_clear_vinyl_stickers',
    categorySlug: 'labels-stickers',
    productSlug: 'clear-vinyl-stickers',
    productName: 'Clear Vinyl Stickers',
    quantity: 550,
    unitPrice: 33,
    discountPercent: 0,
    status: 'paid',
    daysAgo: 0,
    shippingAddress: {
      fullName: 'Aarav Mehta',
      email: 'aarav@vertexprints.com',
      phone: '+91 98201 44510',
      line1: 'Plot 14, Industrial Estate, Andheri East',
      line2: 'Near MIDC Gate 2',
      city: 'Mumbai',
      state: 'Maharashtra',
      postalCode: '400093',
      country: 'India',
    },
    selectedOptions: [
      { groupKey: 'finish', groupLabel: 'Finish', value: 'clear-gloss', label: 'Clear Gloss' },
    ],
  },
];

export const orderSeed: ModuleSeed = {
  name: 'orders',
  async clear(database) {
    const orderIds = SEED_ORDERS.map((o) => o.id);
    const draftIds = SEED_ORDERS.map((o) => o.draftOrderId);
    const artworkIds = SEED_ORDERS.map((o) => o.artworkId);

    await database.delete(order).where(inArray(order.id, orderIds));
    await database.delete(proofVersion).where(inArray(proofVersion.draftOrderId, draftIds));
    await database.delete(draftOrder).where(inArray(draftOrder.id, draftIds));
    await database.delete(artworkUpload).where(inArray(artworkUpload.id, artworkIds));
  },
  async run(database) {
    await ensureSeedStorageFiles();

    const artworks = SEED_ORDERS.map((o) => ({
      id: o.artworkId,
      userId: o.userId,
      fileName: o.artworkFileName,
      mimeType: 'image/png',
      sizeBytes: 248_000,
      storageBucket: ARTWORK_BUCKET,
      storagePath: SEED_ARTWORK_PATH,
      createdAt: daysAgoDate(o.daysAgo),
    }));

    const drafts = SEED_ORDERS.map((o) => ({
      id: o.draftOrderId,
      userId: o.userId,
      quoteId: o.quoteId,
      artworkId: o.artworkId,
      productId: o.productId,
      categorySlug: o.categorySlug,
      productSlug: o.productSlug,
      productName: o.productName,
      quantity: o.quantity,
      selectedOptions: o.selectedOptions,
      breakdown: buildBreakdown(o.quantity, o.unitPrice, o.discountPercent),
      status: (o.status === 'awaiting_payment' ? 'proof_approved' : 'paid') as DraftOrderStatus,
      createdAt: daysAgoDate(o.daysAgo),
      updatedAt: daysAgoDate(o.daysAgo),
    }));

    const orders = SEED_ORDERS.map((o) => {
      const createdAt = daysAgoDate(o.daysAgo);
      const isPaid = o.status !== 'awaiting_payment';
      return {
        id: o.id,
        orderNumber: o.orderNumber,
        userId: o.userId,
        draftOrderId: o.draftOrderId,
        quoteId: o.quoteId,
        artworkId: o.artworkId,
        artworkFileName: o.artworkFileName,
        productId: o.productId,
        categorySlug: o.categorySlug,
        productSlug: o.productSlug,
        productName: o.productName,
        quantity: o.quantity,
        selectedOptions: o.selectedOptions,
        breakdown: buildBreakdown(o.quantity, o.unitPrice, o.discountPercent),
        shippingAddress: o.shippingAddress,
        status: o.status,
        paymentProvider: 'razorpay',
        providerOrderId: isPaid ? `order_seed_${o.id}` : null,
        paidAt: isPaid ? createdAt : null,
        createdAt,
        updatedAt: createdAt,
      };
    });

    const proofVersions = SEED_ORDERS.flatMap((o, idx) => {
      const baseTime = daysAgoDate(o.daysAgo);
      const mimeType = 'image/png';
      const hasMultiVersion = idx % 2 === 0;

      if (hasMultiVersion) {
        const v1Time = new Date(baseTime.getTime() - 4 * 60 * 60 * 1000);
        return [
          {
            id: `seed-prf-${o.id}-v1`,
            draftOrderId: o.draftOrderId,
            versionNumber: 1,
            status: 'changes_requested' as const,
            storageBucket: PROOF_BUCKET,
            storagePath: SEED_PROOF_PATH,
            fileName: `v1-${o.artworkFileName}`,
            mimeType,
            sizeBytes: 248_000,
            previewNote: 'Initial prepress proof generated from customer artwork.',
            actedByUserId: o.userId,
            actedAt: v1Time,
            changeRequestNote: 'Please widen safe bleed margin by 2mm and boost contrast.',
            createdAt: v1Time,
          },
          {
            id: `seed-prf-${o.id}-v2`,
            draftOrderId: o.draftOrderId,
            versionNumber: 2,
            status: 'approved' as const,
            storageBucket: PROOF_BUCKET,
            storagePath: SEED_PROOF_PATH,
            fileName: `v2-${o.artworkFileName}`,
            mimeType,
            sizeBytes: 252_000,
            previewNote: 'Updated bleed margin (+2mm) and verified print contrast.',
            actedByUserId: o.userId,
            actedAt: baseTime,
            changeRequestNote: null,
            createdAt: baseTime,
          },
        ];
      }

      return [
        {
          id: `seed-prf-${o.id}-v1`,
          draftOrderId: o.draftOrderId,
          versionNumber: 1,
          status: 'approved' as const,
          storageBucket: PROOF_BUCKET,
          storagePath: SEED_PROOF_PATH,
          fileName: o.artworkFileName,
          mimeType,
          sizeBytes: 248_000,
          previewNote: 'Prepress proof verified and approved for production.',
          actedByUserId: o.userId,
          actedAt: baseTime,
          changeRequestNote: null,
          createdAt: baseTime,
        },
      ];
    });

    await database.insert(artworkUpload).values(artworks).onConflictDoNothing();
    await database.insert(draftOrder).values(drafts).onConflictDoNothing();
    await database.insert(proofVersion).values(proofVersions).onConflictDoNothing();
    await database.insert(order).values(orders).onConflictDoNothing();
  },
};
