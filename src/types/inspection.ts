export type ComplianceStatus = 'CUMPLE' | 'PARCIALMENTE' | 'NO_CUMPLE' | 'PENDIENTE';

export interface InspectionItem {
  id: number;
  code?: string;
  category: string;
  description: string;
  recommendation?: string;
}

export interface ItemResponse {
  itemId: number;
  status: ComplianceStatus;
  observation?: string;
  photos?: string[]; // Base64 or image URLs
  updatedAt?: string;
}

export interface InspectionMetadata {
  id: string;
  establecimiento: string;
  piso: string;
  administrador: string;
  inspector: string;
  fecha: string;
  hora: string;
  codigoDocumento?: string;
  versionDoc?: string;
}

export interface InspectionSession {
  metadata: InspectionMetadata;
  items: InspectionItem[];
  responses: Record<number, ItemResponse>; // itemId -> response
  isCompleted: boolean;
  createdAt: string;
  lastSavedAt: string;
}

export interface CategoryProgress {
  category: string;
  total: number;
  answered: number;
  cumpleCount: number;
  parcialCount: number;
  noCumpleCount: number;
  percentage: number;
  scorePercentage: number;
}

export interface InspectionStats {
  totalItems: number;
  answeredItems: number;
  pendingItems: number;
  cumpleCount: number;
  parcialCount: number;
  noCumpleCount: number;
  earnedPoints: number;
  maxPoints: number;
  compliancePercentage: number; // Score: (Cumple*2 + Parcial*1)/(Total*2) * 100%
  completionPercentage: number; // % of answered items
  level: 'EXCELENTE' | 'SATISFACTORIO' | 'EN_RIESGO' | 'CRITICO';
  levelColor: string;
}
