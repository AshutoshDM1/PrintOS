export interface DesignJson {
  backgroundColor: string;
  text: string;
  textColor: string;
  fontSize: number;
  textX: number;
  textY: number;
  orientation: 'portrait' | 'landscape';
  logoDataUrl?: string | null;
  logoScale?: number;
}

export interface SavedDesign {
  id: string;
  userId: string;
  productId: string;
  name: string;
  designJson: DesignJson;
  createdAt: string;
  updatedAt: string;
}

export interface SaveDesignPayload {
  id?: string;
  productId: string;
  name: string;
  designJson: DesignJson;
}
