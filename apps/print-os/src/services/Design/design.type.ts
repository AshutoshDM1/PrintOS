export interface LegacyDesignJson {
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

export interface FabricDesignJson {
  version: 2;
  width: number;
  height: number;
  orientation: 'portrait' | 'landscape';
  thumbnailDataUrl?: string | null;
  fabricJson: Record<string, unknown>;
}

export type DesignJson = FabricDesignJson | LegacyDesignJson;

export function isFabricDesignJson(json: DesignJson): json is FabricDesignJson {
  return 'version' in json && json.version === 2;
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
