import type { QuoteBreakdown, SelectedOptionSnapshot } from '../Quote/quote.type';

export type ProofVersionStatus =
  'pending' | 'ready' | 'approved' | 'changes_requested' | 'superseded';

export type DraftOrderStatus =
  'pending_proof' | 'proof_ready' | 'changes_requested' | 'proof_approved' | 'paid' | 'cancelled';

export interface ArtworkUploadPayload {
  fileName: string;
  mimeType:
    | 'image/png'
    | 'image/jpeg'
    | 'image/webp'
    | 'image/svg+xml'
    | 'application/pdf'
    | 'application/postscript'
    | 'application/illustrator';
  sizeBytes: number;
  contentBase64: string;
}

export interface ArtworkUploadResult {
  artworkId: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
}

export interface CreateDraftPayload {
  quoteId: string;
  artworkId: string;
}

export interface ProofVersion {
  id: string;
  draftOrderId: string;
  versionNumber: number;
  status: ProofVersionStatus;
  previewNote: string | null;
  hasProofFile: boolean;
  fileName?: string | null;
  actedByUserId: string | null;
  actedAt: string | null;
  changeRequestNote: string | null;
  createdAt: string;
}

export interface DraftOrder {
  id: string;
  quoteId: string;
  artworkId: string;
  artworkFileName: string;
  artworkMimeType: string;
  artworkSizeBytes: number;
  productId: string;
  categorySlug: string;
  productSlug: string;
  productName: string;
  quantity: number;
  selectedOptions: SelectedOptionSnapshot[];
  breakdown: QuoteBreakdown;
  status: DraftOrderStatus;
  latestProof: ProofVersion | null;
  proofHistory: ProofVersion[];
  checkoutAllowed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SignedFileUrlResult {
  url: string;
  fileName: string;
  mimeType: string;
}
